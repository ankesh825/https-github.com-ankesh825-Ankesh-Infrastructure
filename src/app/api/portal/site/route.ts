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
    user.roles.includes("SITE_MANAGER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    user.roles.includes("ENGINEER") ||
    hasPermission(user, "projects:write");

  const filter = isStaff ? {} : { project: { customerId: user.customerId ?? "__none__" } };

  const [siteReports, inspections, projects] = await Promise.all([
    prisma.siteReport.findMany({
      where: filter,
      include: { project: { select: { id: true, projectCode: true, name: true } } },
      orderBy: { reportDate: "desc" },
    }),
    prisma.inspection.findMany({
      where: filter,
      include: { project: { select: { id: true, projectCode: true, name: true } } },
      orderBy: { inspectedAt: "desc" },
    }),
    prisma.project.findMany({
      where: isStaff ? { deletedAt: null } : { deletedAt: null, customerId: user.customerId ?? "__none__" },
      select: { id: true, projectCode: true, name: true },
    }),
  ]);

  return NextResponse.json({ siteReports, inspections, projects });
}

const siteActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_DPR"),
    projectId: z.string(),
    weatherNotes: z.string().max(300).optional(),
    labourCount: z.coerce.number().int().nonnegative(),
    progressNotes: z.string().min(5).max(2000),
    safetyNotes: z.string().max(1000).optional(),
    delays: z.string().max(1000).optional(),
  }),
  z.object({
    action: z.literal("APPROVE_DPR"),
    reportId: z.string(),
  }),
  z.object({
    action: z.literal("CREATE_INSPECTION"),
    projectId: z.string(),
    title: z.string().min(3).max(200),
    inspector: z.string().min(2).max(120),
    status: z.enum(["SCHEDULED", "PASSED", "DEFECTS_FOUND", "REINSPECTION"]),
    findings: z.string().max(1500).optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "projects:write") && !user?.roles.includes("SITE_MANAGER")) {
    return NextResponse.json({ error: "Authorized site personnel permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = siteActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid site record.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.action === "CREATE_DPR") {
    const report = await prisma.siteReport.create({
      data: {
        projectId: parsed.data.projectId,
        weatherNotes: parsed.data.weatherNotes?.trim() || null,
        labourCount: parsed.data.labourCount,
        progressNotes: parsed.data.progressNotes.trim(),
        safetyNotes: parsed.data.safetyNotes?.trim() || null,
        delays: parsed.data.delays?.trim() || null,
        submittedById: user!.id,
        approved: false,
      },
    });
    await writeAuditLog({
      userId: user!.id,
      action: "SITE_DPR_SUBMITTED",
      entityType: "SiteReport",
      entityId: report.id,
    });
    return NextResponse.json({ report }, { status: 201 });
  }

  if (parsed.data.action === "APPROVE_DPR") {
    if (!user!.roles.includes("FOUNDER") && !user!.roles.includes("SITE_MANAGER") && !user!.roles.includes("PROJECT_MANAGER")) {
      return NextResponse.json({ error: "Site/Project Manager or Founder required to approve DPR." }, { status: 403 });
    }
    const updated = await prisma.siteReport.update({
      where: { id: parsed.data.reportId },
      data: { approved: true },
    });
    await writeAuditLog({
      userId: user!.id,
      action: "SITE_DPR_APPROVED",
      entityType: "SiteReport",
      entityId: updated.id,
    });
    return NextResponse.json({ report: updated });
  }

  const inspection = await prisma.inspection.create({
    data: {
      projectId: parsed.data.projectId,
      title: parsed.data.title.trim(),
      inspector: parsed.data.inspector.trim(),
      status: parsed.data.status,
      findings: parsed.data.findings?.trim() || null,
    },
  });
  await writeAuditLog({
    userId: user!.id,
    action: "SITE_INSPECTION_RECORDED",
    entityType: "Inspection",
    entityId: inspection.id,
  });
  return NextResponse.json({ inspection }, { status: 201 });
}
