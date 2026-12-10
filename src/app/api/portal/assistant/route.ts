import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { calculateBoqTotals } from "@/lib/boq";
import { readSafeJson } from "@/lib/security";

const querySchema = z.object({
  prompt: z.string().min(2).max(1000),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:read"))) {
    return NextResponse.json({ error: "Authorized staff access required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = querySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  const q = parsed.data.prompt.toLowerCase();
  const [projects, enquiries, vendors, estimates, compliance, overduePhases] = await Promise.all([
    prisma.project.findMany({ where: { deletedAt: null }, orderBy: { updatedAt: "desc" }, take: 10 }),
    prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.vendor.findMany({ take: 10 }),
    prisma.estimate.findMany({ include: { items: true }, take: 5 }),
    prisma.complianceRecord.findMany({ take: 10 }),
    prisma.projectPhase.findMany({
      where: {
        deadline: { lt: new Date() },
        status: { notIn: ["COMPLETED", "APPROVED"] },
      },
      include: { project: { select: { projectCode: true, name: true } } },
    }),
  ]);

  const citations: Array<{ label: string; source: string; type: "CONFIRMED_RECORD" | "ESTIMATE" }> = [];
  const sections: string[] = [];

  if (q.includes("project") || q.includes("status") || q.includes("summary") || q.includes("weekly") || q.includes("overdue")) {
    sections.push(
      `CONFIRMED DATABASE RECORDS — Projects (${projects.length} total):\n` +
        (projects.length === 0
          ? "- No projects recorded yet."
          : projects
              .map(
                (p) =>
                  `- [${p.projectCode}] ${p.name} (${p.category}) | Phase ${p.currentStageNum}/21: ${p.currentPhaseName} | Status: ${p.status}${p.isSample ? " [SAMPLE DATA]" : ""}`
              )
              .join("\n"))
    );
    citations.push({ label: "Projects Table", source: "PostgreSQL/Prisma Project Records", type: "CONFIRMED_RECORD" });

    sections.push(
      `OVERDUE LIFECYCLE STAGES: ${overduePhases.length} overdue stage(s) detected.` +
        (overduePhases.length > 0
          ? "\n" + overduePhases.map((op) => `- ${op.project.projectCode}: Stage ${op.stageNumber} (${op.name})`).join("\n")
          : "")
    );
  }

  if (q.includes("boq") || q.includes("budget") || q.includes("cost") || q.includes("estimate") || q.includes("quot")) {
    const estLines = estimates.map((est) => {
      const t = calculateBoqTotals(est.items, est.overheadPct, est.contingencyPct, est.taxPct, est.profitMarginPct);
      return `- [${est.estimateCode}] ${est.title}: Direct ₹${t.directSubtotal.toLocaleString("en-IN")} | Grand Total (incl. OH/Tax/Margin): ₹${t.grandTotal.toLocaleString("en-IN")} | Unverified Line Items: ${t.unverifiedCount}${est.isSample ? " [SAMPLE/PROVISIONAL]" : ""}`;
    });
    sections.push(
      `ESTIMATES & BOQ (Provisional/Estimate Data — Not Guaranteed Final Cost):\n` +
        (estLines.length ? estLines.join("\n") : "- No BOQ estimates found.")
    );
    citations.push({ label: "BOQ & Estimate Engine", source: "Estimate & BoqItem Tables", type: "ESTIMATE" });
  }

  if (q.includes("lead") || q.includes("enquir") || q.includes("vendor") || q.includes("compliance") || sections.length === 0) {
    sections.push(
      `CONFIRMED CRM & OPERATIONS SUMMARY:\n` +
        `- Enquiries: ${enquiries.length} total (${enquiries.filter((e) => e.status === "NEW").length} NEW)\n` +
        `- Registered Vendors: ${vendors.length} (${vendors.filter((v) => v.verificationStatus === "PENDING").length} awaiting Founder verification)\n` +
        `- Tracked Compliance Items: ${compliance.length} (${compliance.filter((c) => c.status === "REQUIRED" || c.status === "EXPIRED").length} requiring action)`
    );
    citations.push({ label: "CRM, Vendor & Compliance Tables", source: "Live ERP Database", type: "CONFIRMED_RECORD" });
  }

  const reply = [
    sections.join("\n\n"),
    "GOVERNANCE GUARDRAIL: This assistant reports live database records only, distinguishes provisional estimates from confirmed financials, and never approves transactions, signs contracts, or submits regulatory/bank filings.",
  ].join("\n\n");

  return NextResponse.json({ reply, citations });
}
