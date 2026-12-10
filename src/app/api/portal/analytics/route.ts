import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:read"))) {
    return NextResponse.json({ error: "Executive analytics permission required." }, { status: 403 });
  }

  const [projects, enquiries, vendors, invoices, payments, expenses, compliance, departments, siteReports] =
    await Promise.all([
      prisma.project.findMany({ where: { deletedAt: null } }),
      prisma.enquiry.findMany(),
      prisma.vendor.findMany(),
      prisma.invoice.findMany(),
      prisma.payment.findMany(),
      prisma.expense.findMany(),
      prisma.complianceRecord.findMany(),
      prisma.department.findMany({ include: { _count: { select: { employees: true } } } }),
      prisma.siteReport.findMany(),
    ]);

  const byCategory: Record<string, number> = {};
  for (const p of projects) {
    byCategory[p.category] = (byCategory[p.category] ?? 0) + 1;
  }

  const enquiriesBySource: Record<string, number> = {};
  for (const e of enquiries) {
    const key = e.utmSource?.trim() || e.source || "DIRECT";
    enquiriesBySource[key] = (enquiriesBySource[key] ?? 0) + 1;
  }

  const convertedLeads = enquiries.filter((e) => e.status === "CONVERTED").length;
  const leadConversionPct = enquiries.length > 0 ? Math.round((convertedLeads / enquiries.length) * 100) : 0;

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
  const totalInvoiced = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = payments.reduce((s, p) => s + p.amount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return NextResponse.json({
    summary: {
      totalProjects: projects.length,
      sampleProjects: projects.filter((p) => p.isSample).length,
      totalEnquiries: enquiries.length,
      convertedLeads,
      leadConversionPct,
      totalBudget,
      totalSpent,
      totalInvoiced,
      totalCollected,
      totalExpenses,
      siteReportsCount: siteReports.length,
      vacantDepartments: departments.filter((d) => d.isVacant).length,
      totalDepartments: departments.length,
    },
    byCategory,
    enquiriesBySource,
    vendorBreakdown: {
      pending: vendors.filter((v) => v.verificationStatus === "PENDING").length,
      verified: vendors.filter((v) => v.verificationStatus === "VERIFIED").length,
      rejected: vendors.filter((v) => v.verificationStatus === "REJECTED").length,
    },
    complianceBreakdown: {
      required: compliance.filter((c) => c.status === "REQUIRED").length,
      verified: compliance.filter((c) => c.status === "VERIFIED").length,
      expired: compliance.filter((c) => c.status === "EXPIRED").length,
    },
    projectPerformance: projects.map((p) => ({
      projectCode: p.projectCode,
      name: p.name,
      category: p.category,
      budget: p.budget,
      spent: p.spent,
      progressPct: Math.round((p.currentStageNum / 21) * 100),
      status: p.status,
      isSample: p.isSample,
    })),
  });
}
