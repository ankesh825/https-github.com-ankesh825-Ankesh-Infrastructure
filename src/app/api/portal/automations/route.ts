import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "founder:manage"))) {
    return NextResponse.json({ error: "Founder permission required." }, { status: 403 });
  }

  const rules = await prisma.automationRule.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ rules });
}

const ruleActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_RULE"),
    name: z.string().min(3).max(160),
    triggerType: z.enum(["LEAD_CREATED", "CONTRACT_APPROVED", "DEADLINE_MISSED", "INVOICE_DUE"]),
    description: z.string().min(3).max(400),
  }),
  z.object({
    action: z.literal("TOGGLE_RULE"),
    ruleId: z.string(),
    isEnabled: z.boolean(),
  }),
  z.object({
    action: z.literal("EVALUATE_NOW"),
    ruleId: z.string(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "founder:manage"))) {
    return NextResponse.json({ error: "Founder permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = ruleActionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid automation request." }, { status: 400 });

  if (parsed.data.action === "CREATE_RULE") {
    const rule = await prisma.automationRule.create({
      data: {
        name: parsed.data.name.trim(),
        triggerType: parsed.data.triggerType,
        actionJson: JSON.stringify({ description: parsed.data.description.trim() }),
        isEnabled: true,
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "AUTOMATION_RULE_CREATED",
      entityType: "AutomationRule",
      entityId: rule.id,
    });
    return NextResponse.json({ rule }, { status: 201 });
  }

  if (parsed.data.action === "TOGGLE_RULE") {
    const rule = await prisma.automationRule.update({
      where: { id: parsed.data.ruleId },
      data: { isEnabled: parsed.data.isEnabled },
    });
    await writeAuditLog({
      userId: user.id,
      action: "AUTOMATION_RULE_TOGGLED",
      entityType: "AutomationRule",
      entityId: rule.id,
      details: { isEnabled: rule.isEnabled },
    });
    return NextResponse.json({ rule });
  }

  // EVALUATE_NOW — inspects real DB records for DEADLINE_MISSED / INVOICE_DUE / LEAD_CREATED
  const rule = await prisma.automationRule.findUnique({ where: { id: parsed.data.ruleId } });
  if (!rule) return NextResponse.json({ error: "Rule not found." }, { status: 404 });

  let matches = 0;
  let summary = "";

  if (rule.triggerType === "DEADLINE_MISSED") {
    const overdue = await prisma.projectPhase.findMany({
      where: { deadline: { lt: new Date() }, status: { notIn: ["COMPLETED", "APPROVED"] } },
    });
    matches = overdue.length;
    summary = `Found ${matches} overdue project lifecycle stage(s).`;
  } else if (rule.triggerType === "INVOICE_DUE") {
    const unpaid = await prisma.invoice.findMany({
      where: { status: { in: ["ISSUED", "OVERDUE", "PARTIALLY_PAID"] } },
    });
    matches = unpaid.length;
    summary = `Found ${matches} outstanding/unpaid invoice(s).`;
  } else if (rule.triggerType === "LEAD_CREATED") {
    const newLeads = await prisma.enquiry.findMany({ where: { status: "NEW" } });
    matches = newLeads.length;
    summary = `Found ${matches} unqualified NEW lead(s).`;
  } else {
    const contracts = await prisma.contract.findMany({ where: { status: "ACTIVE" } });
    matches = contracts.length;
    summary = `Found ${matches} active contract(s).`;
  }

  if (matches > 0) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: `Automation Triggered: ${rule.name}`,
        message: summary,
        link: "/portal/founder",
      },
    });
  }

  await prisma.automationRule.update({
    where: { id: rule.id },
    data: { lastRunAt: new Date() },
  });

  await writeAuditLog({
    userId: user.id,
    action: "AUTOMATION_RULE_EVALUATED",
    entityType: "AutomationRule",
    entityId: rule.id,
    details: { matches, summary },
  });

  return NextResponse.json({ matches, summary });
}
