import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { calculateBoqTotals } from "@/lib/boq";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, "boq:read")) {
    return NextResponse.json({ error: "BOQ read permission required." }, { status: 403 });
  }

  const isStaff =
    user?.roles.includes("FOUNDER") ||
    hasPermission(user, "projects:write") ||
    hasPermission(user, "boq:write");

  const estimates = await prisma.estimate.findMany({
    where: isStaff
      ? {}
      : { project: { customerId: user?.customerId ?? "__none__" } },
    include: {
      project: { select: { id: true, name: true, projectCode: true } },
      items: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const enriched = estimates.map((est) => ({
    ...est,
    totals: calculateBoqTotals(
      est.items,
      est.overheadPct,
      est.contingencyPct,
      est.taxPct,
      est.profitMarginPct
    ),
  }));

  return NextResponse.json({ estimates: enriched });
}

const boqActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_ESTIMATE"),
    projectId: z.string().optional(),
    title: z.string().min(3).max(160),
    overheadPct: z.coerce.number().min(0).max(50).default(8),
    contingencyPct: z.coerce.number().min(0).max(50).default(5),
    taxPct: z.coerce.number().min(0).max(40).default(18),
    profitMarginPct: z.coerce.number().min(0).max(50).default(10),
  }),
  z.object({
    action: z.literal("ADD_ITEM"),
    estimateId: z.string(),
    category: z.enum(["MATERIAL", "LABOUR", "EQUIPMENT", "TRANSPORT", "CONTRACTOR"]),
    itemCode: z.string().min(2).max(40),
    description: z.string().min(3).max(300),
    unit: z.string().min(1).max(30),
    quantity: z.coerce.number().positive(),
    unitRate: z.coerce.number().nonnegative(),
    rateSource: z.string().min(3).max(200),
    isVerified: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("UPDATE_ITEM_RATE"),
    itemId: z.string(),
    quantity: z.coerce.number().positive(),
    unitRate: z.coerce.number().nonnegative(),
    rateSource: z.string().min(3).max(200),
    isVerified: z.boolean(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "boq:write")) {
    return NextResponse.json({ error: "Authorized BOQ rate edit permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = boqActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid BOQ request.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.action === "CREATE_ESTIMATE") {
    const code = `BOQ-${Date.now().toString().slice(-6)}`;
    const est = await prisma.estimate.create({
      data: {
        estimateCode: code,
        projectId: parsed.data.projectId || null,
        title: parsed.data.title.trim(),
        overheadPct: parsed.data.overheadPct,
        contingencyPct: parsed.data.contingencyPct,
        taxPct: parsed.data.taxPct,
        profitMarginPct: parsed.data.profitMarginPct,
        notes: "Created by authorized estimator. Rates require source attribution before quotation issue.",
      },
    });
    await writeAuditLog({
      userId: user?.id,
      action: "BOQ_ESTIMATE_CREATED",
      entityType: "Estimate",
      entityId: est.id,
      details: { estimateCode: code },
    });
    return NextResponse.json({ estimate: est }, { status: 201 });
  }

  if (parsed.data.action === "ADD_ITEM") {
    const item = await prisma.boqItem.create({
      data: {
        estimateId: parsed.data.estimateId,
        category: parsed.data.category,
        itemCode: parsed.data.itemCode.trim(),
        description: parsed.data.description.trim(),
        unit: parsed.data.unit.trim(),
        quantity: parsed.data.quantity,
        unitRate: parsed.data.unitRate,
        rateSource: parsed.data.rateSource.trim(),
        rateDate: new Date(),
        isVerified: parsed.data.isVerified,
      },
    });
    await writeAuditLog({
      userId: user?.id,
      action: "BOQ_ITEM_ADDED",
      entityType: "BoqItem",
      entityId: item.id,
      details: { itemCode: item.itemCode, unitRate: item.unitRate, isVerified: item.isVerified },
    });
    return NextResponse.json({ item }, { status: 201 });
  }

  const updated = await prisma.boqItem.update({
    where: { id: parsed.data.itemId },
    data: {
      quantity: parsed.data.quantity,
      unitRate: parsed.data.unitRate,
      rateSource: parsed.data.rateSource.trim(),
      rateDate: new Date(),
      isVerified: parsed.data.isVerified,
    },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "BOQ_RATE_UPDATED",
    entityType: "BoqItem",
    entityId: updated.id,
    details: { unitRate: updated.unitRate, rateSource: updated.rateSource, isVerified: updated.isVerified },
  });

  return NextResponse.json({ item: updated });
}
