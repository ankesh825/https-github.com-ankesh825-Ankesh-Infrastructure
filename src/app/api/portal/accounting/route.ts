import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { computeAccountDelta, validateBalancedJournal } from "@/lib/accounting";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "finance:write"))) {
    return NextResponse.json({ error: "Accounting / Finance Manager permission required." }, { status: 403 });
  }

  const [accounts, entries] = await Promise.all([
    prisma.account.findMany({ orderBy: { code: "asc" } }),
    prisma.journalEntry.findMany({
      include: { account: { select: { code: true, name: true, accountType: true } } },
      orderBy: { entryDate: "desc" },
      take: 60,
    }),
  ]);

  const totalAssets = accounts.filter((a) => a.accountType === "ASSET").reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = accounts.filter((a) => a.accountType === "LIABILITY").reduce((s, a) => s + a.balance, 0);
  const totalEquity = accounts.filter((a) => a.accountType === "EQUITY").reduce((s, a) => s + a.balance, 0);
  const totalRevenue = accounts.filter((a) => a.accountType === "REVENUE").reduce((s, a) => s + a.balance, 0);
  const totalExpense = accounts.filter((a) => a.accountType === "EXPENSE").reduce((s, a) => s + a.balance, 0);
  const netProfit = totalRevenue - totalExpense;

  return NextResponse.json({
    accounts,
    entries,
    statements: {
      profitAndLoss: { totalRevenue, totalExpense, netProfit },
      balanceSheet: {
        totalAssets,
        totalLiabilities,
        totalEquityIncludingNetProfit: totalEquity + netProfit,
      },
    },
  });
}

const postSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_ACCOUNT"),
    code: z.string().min(2).max(20),
    name: z.string().min(2).max(120),
    accountType: z.enum(["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"]),
  }),
  z.object({
    action: z.literal("POST_JOURNAL"),
    reference: z.string().min(2).max(60),
    description: z.string().min(3).max(300),
    debitAccountId: z.string(),
    creditAccountId: z.string(),
    amount: z.coerce.number().positive(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "finance:write"))) {
    return NextResponse.json({ error: "Accounting write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid accounting payload.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.action === "CREATE_ACCOUNT") {
    const account = await prisma.account.create({
      data: {
        code: parsed.data.code.trim(),
        name: parsed.data.name.trim(),
        accountType: parsed.data.accountType,
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "GL_ACCOUNT_CREATED",
      entityType: "Account",
      entityId: account.id,
    });
    return NextResponse.json({ account }, { status: 201 });
  }

  const { debitAccountId, creditAccountId, amount, reference, description } = parsed.data;
  if (debitAccountId === creditAccountId) {
    return NextResponse.json({ error: "Debit and Credit accounts must be different." }, { status: 400 });
  }

  const validation = validateBalancedJournal([
    { accountId: debitAccountId, debit: amount, credit: 0 },
    { accountId: creditAccountId, debit: 0, credit: amount },
  ]);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const [debitAcc, creditAcc] = await Promise.all([
    prisma.account.findUnique({ where: { id: debitAccountId } }),
    prisma.account.findUnique({ where: { id: creditAccountId } }),
  ]);
  if (!debitAcc || !creditAcc) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const debitDelta = computeAccountDelta(debitAcc.accountType, amount, 0);
  const creditDelta = computeAccountDelta(creditAcc.accountType, 0, amount);

  const [debitEntry, creditEntry] = await prisma.$transaction([
    prisma.journalEntry.create({
      data: {
        accountId: debitAcc.id,
        reference: reference.trim(),
        description: description.trim(),
        debit: amount,
        credit: 0,
      },
    }),
    prisma.journalEntry.create({
      data: {
        accountId: creditAcc.id,
        reference: reference.trim(),
        description: description.trim(),
        debit: 0,
        credit: amount,
      },
    }),
    prisma.account.update({
      where: { id: debitAcc.id },
      data: { balance: debitAcc.balance + debitDelta },
    }),
    prisma.account.update({
      where: { id: creditAcc.id },
      data: { balance: creditAcc.balance + creditDelta },
    }),
  ]);

  await writeAuditLog({
    userId: user.id,
    action: "GL_JOURNAL_POSTED",
    entityType: "JournalEntry",
    entityId: debitEntry.id,
    details: { reference, amount, debitCode: debitAcc.code, creditCode: creditAcc.code },
  });

  return NextResponse.json({ entries: [debitEntry, creditEntry] }, { status: 201 });
}
