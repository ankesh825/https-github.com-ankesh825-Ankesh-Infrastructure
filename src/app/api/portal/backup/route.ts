import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.roles.includes("FOUNDER")) {
    return NextResponse.json({ error: "Founder authority required for security diagnostics and backups." }, { status: 403 });
  }

  const download = req.nextUrl.searchParams.get("download") === "1";

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [
    usersCount,
    projectsCount,
    enquiriesCount,
    vendorsCount,
    auditLogsCount,
    failedLogins24h,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.project.count({ where: { deletedAt: null } }),
    prisma.enquiry.count(),
    prisma.vendor.count(),
    prisma.auditLog.count(),
    prisma.auditLog.count({
      where: { action: "USER_LOGIN_FAILED", createdAt: { gte: since24h } },
    }),
  ]);

  if (!download) {
    return NextResponse.json({
      diagnostics: {
        usersCount,
        projectsCount,
        enquiriesCount,
        vendorsCount,
        auditLogsCount,
        failedLogins24h,
        checkedAt: new Date().toISOString(),
      },
    });
  }

  const [
    settings,
    departments,
    projects,
    enquiries,
    estimates,
    accounts,
    journalEntries,
    invoices,
    complianceRecords,
    knowledgeArticles,
  ] = await Promise.all([
    prisma.systemSetting.findMany(),
    prisma.department.findMany(),
    prisma.project.findMany({ include: { phases: true } }),
    prisma.enquiry.findMany(),
    prisma.estimate.findMany({ include: { items: true } }),
    prisma.account.findMany(),
    prisma.journalEntry.findMany(),
    prisma.invoice.findMany({ include: { payments: true } }),
    prisma.complianceRecord.findMany(),
    prisma.knowledgeArticle.findMany(),
  ]);

  await writeAuditLog({
    userId: user.id,
    action: "SYSTEM_BACKUP_EXPORTED",
    entityType: "System",
    details: { projectsCount, enquiriesCount },
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    exportedBy: user.email,
    note: "Password hashes and session secrets are excluded from JSON backups by security policy.",
    data: {
      settings,
      departments,
      projects,
      enquiries,
      estimates,
      accounts,
      journalEntries,
      invoices,
      complianceRecords,
      knowledgeArticles,
    },
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="ankesh-infra-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
