import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isStaff =
    user.roles.includes("FOUNDER") ||
    user.roles.includes("PROCUREMENT_MANAGER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "vendors:approve") ||
    hasPermission(user, "projects:write");

  if (!isStaff && !user.vendorId) {
    return NextResponse.json({ error: "Procurement or Vendor access required." }, { status: 403 });
  }

  if (!isStaff && user.vendorId) {
    const [openRequests, myQuotations, myOrders] = await Promise.all([
      prisma.purchaseRequest.findMany({
        where: { status: { in: ["OPEN", "RFQ_SENT"] } },
        include: { project: { select: { projectCode: true, name: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.quotation.findMany({
        where: { vendorId: user.vendorId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.purchaseOrder.findMany({
        where: { vendorId: user.vendorId },
        include: { project: { select: { projectCode: true, name: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return NextResponse.json({ openRequests, myQuotations, myOrders });
  }

  const [purchaseRequests, quotations, purchaseOrders, inventoryItems, verifiedVendors, projects] =
    await Promise.all([
      prisma.purchaseRequest.findMany({
        include: { project: { select: { id: true, projectCode: true, name: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.quotation.findMany({
        include: { vendor: { select: { id: true, companyName: true, verificationStatus: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.purchaseOrder.findMany({
        include: {
          project: { select: { projectCode: true, name: true } },
          vendor: { select: { companyName: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.inventoryItem.findMany({
        include: { transactions: { take: 5, orderBy: { createdAt: "desc" } } },
        orderBy: { name: "asc" },
      }),
      prisma.vendor.findMany({
        where: { verificationStatus: "VERIFIED" },
        select: { id: true, companyName: true, vendorType: true },
      }),
      prisma.project.findMany({
        where: { deletedAt: null },
        select: { id: true, projectCode: true, name: true },
      }),
    ]);

  return NextResponse.json({
    purchaseRequests,
    quotations,
    purchaseOrders,
    inventoryItems,
    verifiedVendors,
    projects,
  });
}

const procSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_PR"),
    projectId: z.string(),
    itemSummary: z.string().min(3).max(200),
    quantity: z.coerce.number().positive(),
    unit: z.string().min(1).max(30),
  }),
  z.object({
    action: z.literal("SUBMIT_QUOTATION"),
    subject: z.string().min(3).max(200),
    amount: z.coerce.number().positive(),
  }),
  z.object({
    action: z.literal("UPDATE_QUOTATION_STATUS"),
    quotationId: z.string(),
    status: z.enum(["SHORTLISTED", "ACCEPTED", "REJECTED"]),
  }),
  z.object({
    action: z.literal("CREATE_PO"),
    projectId: z.string(),
    vendorId: z.string(),
    itemsSummary: z.string().min(3).max(500),
    total: z.coerce.number().positive(),
  }),
  z.object({
    action: z.literal("UPDATE_PO_STATUS"),
    poId: z.string(),
    status: z.enum(["ISSUED", "DELIVERED", "CLOSED"]),
  }),
  z.object({
    action: z.literal("ADD_INVENTORY_ITEM"),
    sku: z.string().min(2).max(40),
    name: z.string().min(2).max(150),
    category: z.string().min(2).max(60),
    unit: z.string().min(1).max(30),
    stockQty: z.coerce.number().nonnegative().default(0),
    minLevel: z.coerce.number().nonnegative().default(0),
    warehouse: z.string().min(2).max(100).default("Central Warehouse"),
  }),
  z.object({
    action: z.literal("INVENTORY_TX"),
    inventoryItemId: z.string(),
    txType: z.enum(["IN", "OUT", "RETURN"]),
    quantity: z.coerce.number().positive(),
    projectRef: z.string().max(100).optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = procSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid procurement payload.", issues: parsed.error.issues }, { status: 400 });
  }

  const isStaff =
    user.roles.includes("FOUNDER") ||
    user.roles.includes("PROCUREMENT_MANAGER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "vendors:approve");

  if (parsed.data.action === "SUBMIT_QUOTATION") {
    if (!user.vendorId) {
      return NextResponse.json({ error: "Only registered vendors can submit quotations." }, { status: 403 });
    }
    const quoteCode = `QT-${Date.now().toString().slice(-6)}`;
    const quote = await prisma.quotation.create({
      data: {
        quoteCode,
        vendorId: user.vendorId,
        subject: parsed.data.subject.trim(),
        amount: parsed.data.amount,
        status: "SUBMITTED",
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "VENDOR_QUOTATION_SUBMITTED",
      entityType: "Quotation",
      entityId: quote.id,
      details: { quoteCode, amount: quote.amount },
    });
    return NextResponse.json({ quotation: quote }, { status: 201 });
  }

  if (parsed.data.action === "UPDATE_PO_STATUS") {
    const po = await prisma.purchaseOrder.findUnique({ where: { id: parsed.data.poId } });
    if (!po) return NextResponse.json({ error: "PO not found." }, { status: 404 });

    const isOwnerVendor = user.vendorId && po.vendorId === user.vendorId;
    if (!isStaff && !isOwnerVendor) {
      return NextResponse.json({ error: "Not authorized to update this PO." }, { status: 403 });
    }
    if (isOwnerVendor && !isStaff && parsed.data.status !== "DELIVERED") {
      return NextResponse.json({ error: "Vendors can only mark POs as DELIVERED." }, { status: 403 });
    }

    const updated = await prisma.purchaseOrder.update({
      where: { id: po.id },
      data: { status: parsed.data.status },
    });
    await writeAuditLog({
      userId: user.id,
      action: `PO_${parsed.data.status}`,
      entityType: "PurchaseOrder",
      entityId: po.id,
    });
    return NextResponse.json({ purchaseOrder: updated });
  }

  if (!isStaff && !hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Procurement staff permission required." }, { status: 403 });
  }

  if (parsed.data.action === "CREATE_PR") {
    const prCode = `PR-${Date.now().toString().slice(-6)}`;
    const pr = await prisma.purchaseRequest.create({
      data: {
        prCode,
        projectId: parsed.data.projectId,
        itemSummary: parsed.data.itemSummary.trim(),
        quantity: parsed.data.quantity,
        unit: parsed.data.unit.trim(),
        status: "RFQ_SENT",
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "PURCHASE_REQUEST_CREATED",
      entityType: "PurchaseRequest",
      entityId: pr.id,
    });
    return NextResponse.json({ purchaseRequest: pr }, { status: 201 });
  }

  if (parsed.data.action === "UPDATE_QUOTATION_STATUS") {
    const q = await prisma.quotation.update({
      where: { id: parsed.data.quotationId },
      data: { status: parsed.data.status },
    });
    await writeAuditLog({
      userId: user.id,
      action: `QUOTATION_${parsed.data.status}`,
      entityType: "Quotation",
      entityId: q.id,
    });
    return NextResponse.json({ quotation: q });
  }

  if (parsed.data.action === "CREATE_PO") {
    const vendor = await prisma.vendor.findUnique({ where: { id: parsed.data.vendorId } });
    if (!vendor || vendor.verificationStatus !== "VERIFIED") {
      return NextResponse.json(
        { error: "Purchase Orders can only be issued to VERIFIED vendors." },
        { status: 400 }
      );
    }
    const poCode = `PO-${Date.now().toString().slice(-6)}`;
    const po = await prisma.purchaseOrder.create({
      data: {
        poCode,
        projectId: parsed.data.projectId,
        vendorId: vendor.id,
        itemsJson: JSON.stringify({ summary: parsed.data.itemsSummary.trim() }),
        total: parsed.data.total,
        status: "ISSUED",
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "PURCHASE_ORDER_ISSUED",
      entityType: "PurchaseOrder",
      entityId: po.id,
      details: { poCode, vendorId: vendor.id, total: po.total },
    });
    return NextResponse.json({ purchaseOrder: po }, { status: 201 });
  }

  if (parsed.data.action === "ADD_INVENTORY_ITEM") {
    const item = await prisma.inventoryItem.create({
      data: {
        sku: parsed.data.sku.trim().toUpperCase(),
        name: parsed.data.name.trim(),
        category: parsed.data.category.trim(),
        unit: parsed.data.unit.trim(),
        stockQty: parsed.data.stockQty,
        minLevel: parsed.data.minLevel,
        warehouse: parsed.data.warehouse.trim(),
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "INVENTORY_ITEM_CREATED",
      entityType: "InventoryItem",
      entityId: item.id,
    });
    return NextResponse.json({ item }, { status: 201 });
  }

  // INVENTORY_TX
  const invItem = await prisma.inventoryItem.findUnique({ where: { id: parsed.data.inventoryItemId } });
  if (!invItem) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });

  const delta = parsed.data.txType === "OUT" ? -parsed.data.quantity : parsed.data.quantity;
  if (invItem.stockQty + delta < 0) {
    return NextResponse.json({ error: "Insufficient stock quantity for issue." }, { status: 400 });
  }

  const [updatedItem, tx] = await prisma.$transaction([
    prisma.inventoryItem.update({
      where: { id: invItem.id },
      data: { stockQty: invItem.stockQty + delta },
    }),
    prisma.inventoryTransaction.create({
      data: {
        inventoryItemId: invItem.id,
        txType: parsed.data.txType,
        quantity: parsed.data.quantity,
        projectRef: parsed.data.projectRef?.trim() || null,
      },
    }),
  ]);

  await writeAuditLog({
    userId: user.id,
    action: `INVENTORY_${parsed.data.txType}`,
    entityType: "InventoryItem",
    entityId: invItem.id,
    details: { quantity: parsed.data.quantity, newStock: updatedItem.stockQty },
  });

  return NextResponse.json({ item: updatedItem, transaction: tx }, { status: 201 });
}
