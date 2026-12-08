import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const project = await prisma.project.findUnique({
    where: { id: context.params.id },
    include: {
      manager: { select: { id: true, name: true, email: true } },
      customer: { include: { user: { select: { id: true, name: true, email: true } } } },
      phases: {
        orderBy: { stageNumber: "asc" },
        include: {
          department: { select: { id: true, name: true, code: true } },
          assignedUser: { select: { id: true, name: true } },
        },
      },
      tasks: {
        orderBy: { createdAt: "desc" },
        include: { assignee: { select: { id: true, name: true } } },
      },
      risks: { orderBy: { createdAt: "desc" } },
      estimates: { include: { items: true } },
      designRevisions: { orderBy: { revisionNumber: "desc" } },
      invoices: { include: { payments: true } },
      compliance: true,
      siteReports: { orderBy: { reportDate: "desc" }, take: 10 },
    },
  });

  if (!project || project.deletedAt) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const isCompanyStaff =
    user.roles.includes("FOUNDER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "projects:write");

  if (!isCompanyStaff) {
    const isOwnCustomerProject = user.customerId && project.customerId === user.customerId;
    if (!isOwnCustomerProject) {
      return NextResponse.json({ error: "Access denied to this project." }, { status: 403 });
    }
  }

  return NextResponse.json({ project });
}
