import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { PROJECT_LIFECYCLE_STAGES } from "@/lib/constants";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, "crm:read")) {
    return NextResponse.json({ error: "CRM read permission required." }, { status: 403 });
  }

  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ enquiries });
}

const patchSchema = z.object({
  enquiryId: z.string(),
  action: z.enum(["QUALIFY", "SCHEDULE", "CONVERT_TO_PROJECT", "CLOSE"]),
  projectName: z.string().min(3).max(160).optional(),
  budget: z.coerce.number().nonnegative().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "crm:write")) {
    return NextResponse.json({ error: "CRM write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const enquiry = await prisma.enquiry.findUnique({ where: { id: parsed.data.enquiryId } });
  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  if (parsed.data.action === "CONVERT_TO_PROJECT") {
    if (!hasPermission(user, "projects:write")) {
      return NextResponse.json({ error: "Projects write permission required to convert enquiry." }, { status: 403 });
    }

    const departments = await prisma.department.findMany();
    const deptByCode = Object.fromEntries(departments.map((d) => [d.code, d.id]));
    const projectCode = `AI-${enquiry.category.slice(0, 2)}-${Date.now().toString().slice(-5)}`;

    const project = await prisma.project.create({
      data: {
        projectCode,
        name: parsed.data.projectName || `${enquiry.contactName} — ${enquiry.category.replace("_", " ")} Project`,
        category: enquiry.category,
        customerId: enquiry.customerId,
        managerId: user!.id,
        location: enquiry.location || "Location TBD",
        plotAreaSqFt: enquiry.plotAreaSqFt,
        budget: parsed.data.budget ?? enquiry.estimatedBudget ?? 0,
        currentStageNum: 2,
        currentPhaseName: "Lead Qualification",
        status: "PLANNING",
        description: enquiry.requirements,
        phases: {
          create: PROJECT_LIFECYCLE_STAGES.map((st) => ({
            stageNumber: st.stageNumber,
            name: st.name,
            departmentId: deptByCode[st.deptCode] ?? null,
            assignedUserId: st.stageNumber <= 2 ? user!.id : null,
            status: st.stageNumber === 1 ? "COMPLETED" : st.stageNumber === 2 ? "IN_PROGRESS" : "PENDING",
            approvalStatus: st.stageNumber === 1 ? "APPROVED" : "PENDING",
          })),
        },
      },
    });

    await prisma.enquiry.update({
      where: { id: enquiry.id },
      data: { status: "CONVERTED" },
    });

    await writeAuditLog({
      userId: user?.id,
      action: "ENQUIRY_CONVERTED_TO_PROJECT",
      entityType: "Project",
      entityId: project.id,
      details: { enquiryId: enquiry.id, projectCode },
    });

    return NextResponse.json({ project });
  }

  const nextStatus =
    parsed.data.action === "QUALIFY"
      ? "QUALIFIED"
      : parsed.data.action === "SCHEDULE"
      ? "CONSULTATION_SCHEDULED"
      : "CLOSED";

  const updated = await prisma.enquiry.update({
    where: { id: enquiry.id },
    data: { status: nextStatus, assignedToId: user?.id },
  });

  await writeAuditLog({
    userId: user?.id,
    action: `ENQUIRY_${nextStatus}`,
    entityType: "Enquiry",
    entityId: enquiry.id,
  });

  return NextResponse.json({ enquiry: updated });
}
