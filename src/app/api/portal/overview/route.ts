import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const isFounderOrStaff =
    user.roles.includes("FOUNDER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "projects:write");

  const projectWhere = isFounderOrStaff
    ? { deletedAt: null }
    : user.customerId
    ? { deletedAt: null, customerId: user.customerId }
    : { deletedAt: null, members: { some: { userId: user.id } } };

  const [
    projects,
    enquiriesCount,
    newEnquiriesCount,
    pendingVendorsCount,
    departments,
    invoices,
    payments,
    complianceAlerts,
    researchPendingCount,
    recentAuditLogs,
    notifications,
  ] = await Promise.all([
    prisma.project.findMany({
      where: projectWhere,
      orderBy: { updatedAt: "desc" },
      include: {
        customer: { include: { user: { select: { name: true } } } },
        manager: { select: { name: true } },
      },
    }),
    isFounderOrStaff ? prisma.enquiry.count() : Promise.resolve(0),
    isFounderOrStaff ? prisma.enquiry.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    hasPermission(user, "vendors:approve")
      ? prisma.vendor.count({ where: { verificationStatus: "PENDING" } })
      : Promise.resolve(0),
    prisma.department.findMany({
      include: { headUser: { select: { id: true, name: true, email: true } }, _count: { select: { employees: true } } },
      orderBy: { code: "asc" },
    }),
    prisma.invoice.findMany({
      where: isFounderOrStaff ? {} : { project: { customerId: user.customerId ?? "__none__" } },
    }),
    prisma.payment.findMany({
      where: isFounderOrStaff ? {} : { invoice: { project: { customerId: user.customerId ?? "__none__" } } },
    }),
    prisma.complianceRecord.count({
      where: { status: { in: ["REQUIRED", "EXPIRED"] } },
    }),
    hasPermission(user, "research:approve")
      ? prisma.researchRecord.count({ where: { verificationStatus: "PENDING_VERIFICATION" } })
      : Promise.resolve(0),
    hasPermission(user, "audit:read")
      ? prisma.auditLog.findMany({
          take: 15,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true, email: true } } },
        })
      : Promise.resolve([]),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  return NextResponse.json({
    user,
    metrics: {
      totalProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === "IN_PROGRESS" || p.status === "PLANNING").length,
      completedProjects: projects.filter((p) => p.status === "COMPLETED").length,
      sampleProjectsCount: projects.filter((p) => p.isSample).length,
      enquiriesCount,
      newEnquiriesCount,
      pendingVendorsCount,
      vacantDepartmentsCount: departments.filter((d) => d.isVacant).length,
      totalInvoiced,
      totalCollected,
      outstandingReceivables: Math.max(0, totalInvoiced - totalCollected),
      complianceAlerts,
      researchPendingCount,
    },
    projects,
    departments,
    recentAuditLogs,
    notifications,
  });
}
