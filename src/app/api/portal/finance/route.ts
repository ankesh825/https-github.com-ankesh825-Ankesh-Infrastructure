import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, "finance:read")) {
    return NextResponse.json({ error: "Finance read permission required." }, { status: 403 });
  }

  const isStaff = user?.roles.includes("FOUNDER") || hasPermission(user, "finance:write");
  const filter = isStaff ? {} : { project: { customerId: user?.customerId ?? "__none__" } };

  const [invoices, expenses, projects] = await Promise.all([
    prisma.invoice.findMany({
      where: filter,
      include: {
        project: { select: { id: true, name: true, projectCode: true } },
        payments: true,
      },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.expense.findMany({
      where: filter,
      include: { project: { select: { id: true, name: true, projectCode: true } } },
      orderBy: { incurredAt: "desc" },
    }),
    prisma.project.findMany({
      where: isStaff ? { deletedAt: null } : { deletedAt: null, customerId: user?.customerId ?? "__none__" },
      select: { id: true, projectCode: true, name: true, budget: true, spent: true },
    }),
  ]);

  return NextResponse.json({ invoices, expenses, projects });
}

const financeActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_INVOICE"),
    projectId: z.string(),
    amount: z.coerce.number().positive(),
    taxAmount: z.coerce.number().nonnegative().default(0),
    dueDate: z.string().optional(),
  }),
  z.object({
    action: z.literal("RECORD_PAYMENT"),
    invoiceId: z.string(),
    amount: z.coerce.number().positive(),
    method: z.enum(["BANK_TRANSFER", "NEFT_RTGS", "CHEQUE", "UPI"]),
    referenceNo: z.string().min(3).max(80),
  }),
  z.object({
    action: z.literal("CREATE_EXPENSE"),
    projectId: z.string(),
    category: z.string().min(2).max(80),
    description: z.string().min(3).max(300),
    amount: z.coerce.number().positive(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "finance:write")) {
    return NextResponse.json({ error: "Finance write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = financeActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid finance payload.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.action === "CREATE_INVOICE") {
    const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
    const totalAmount = parsed.data.amount + parsed.data.taxAmount;
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo,
        projectId: parsed.data.projectId,
        amount: parsed.data.amount,
        taxAmount: parsed.data.taxAmount,
        totalAmount,
        status: "ISSUED", // Never treated as proof of payment
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      },
    });
    await writeAuditLog({
      userId: user?.id,
      action: "INVOICE_ISSUED",
      entityType: "Invoice",
      entityId: invoice.id,
      details: { invoiceNo, totalAmount },
    });
    return NextResponse.json({ invoice }, { status: 201 });
  }

  if (parsed.data.action === "RECORD_PAYMENT") {
    const invoice = await prisma.invoice.findUnique({
      where: { id: parsed.data.invoiceId },
      include: { payments: true },
    });
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }
    const payment = await prisma.payment.create({
      data: {
        invoiceId: invoice.id,
        amount: parsed.data.amount,
        method: parsed.data.method,
        referenceNo: parsed.data.referenceNo.trim(),
        recordedById: user?.id,
      },
    });
    const newPaidSum = invoice.payments.reduce((s, p) => s + p.amount, 0) + parsed.data.amount;
    const nextStatus = newPaidSum >= invoice.totalAmount ? "PAID" : "PARTIALLY_PAID";
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: nextStatus },
    });
    await writeAuditLog({
      userId: user?.id,
      action: "PAYMENT_RECORDED",
      entityType: "Payment",
      entityId: payment.id,
      details: { invoiceId: invoice.id, amount: parsed.data.amount, referenceNo: parsed.data.referenceNo },
    });
    return NextResponse.json({ payment }, { status: 201 });
  }

  const expense = await prisma.expense.create({
    data: {
      projectId: parsed.data.projectId,
      category: parsed.data.category.trim(),
      description: parsed.data.description.trim(),
      amount: parsed.data.amount,
      status: "APPROVED",
    },
  });

  await prisma.project.update({
    where: { id: parsed.data.projectId },
    data: { spent: { increment: parsed.data.amount } },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "EXPENSE_RECORDED",
    entityType: "Expense",
    entityId: expense.id,
    details: { projectId: parsed.data.projectId, amount: parsed.data.amount },
  });

  return NextResponse.json({ expense }, { status: 201 });
}
