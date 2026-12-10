import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

const updatePhaseSchema = z.object({
  phaseId: z.string(),
  status: z.enum(["PENDING", "IN_PROGRESS", "REVIEW", "APPROVED", "COMPLETED", "BLOCKED"]),
  approvalStatus: z.enum(["NOT_REQUIRED", "PENDING", "APPROVED", "REJECTED"]).optional(),
  budget: z.coerce.number().nonnegative().optional(),
  deadline: z.string().optional(),
  comments: z.string().max(1000).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await getSessionUser();
  if (!hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Project write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = updatePhaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid phase update payload." }, { status: 400 });
  }

  const phase = await prisma.projectPhase.findFirst({
    where: { id: parsed.data.phaseId, projectId: context.params.id },
  });
  if (!phase) {
    return NextResponse.json({ error: "Project stage not found." }, { status: 404 });
  }

  const existingLogs: Array<Record<string, unknown>> = phase.activityLog
    ? JSON.parse(phase.activityLog)
    : [];
  existingLogs.unshift({
    at: new Date().toISOString(),
    by: user?.name,
    status: parsed.data.status,
    approvalStatus: parsed.data.approvalStatus ?? phase.approvalStatus,
    note: parsed.data.comments ?? "",
  });

  const updatedPhase = await prisma.projectPhase.update({
    where: { id: phase.id },
    data: {
      status: parsed.data.status,
      approvalStatus: parsed.data.approvalStatus ?? phase.approvalStatus,
      budget: parsed.data.budget ?? phase.budget,
      deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : phase.deadline,
      comments: parsed.data.comments ?? phase.comments,
      assignedUserId: phase.assignedUserId ?? user?.id,
      activityLog: JSON.stringify(existingLogs.slice(0, 25)),
    },
  });

  // Update parent project's active phase pointer if this stage is IN_PROGRESS or COMPLETED
  if (parsed.data.status === "IN_PROGRESS" || parsed.data.status === "COMPLETED") {
    await prisma.project.update({
      where: { id: context.params.id },
      data: {
        currentStageNum: phase.stageNumber,
        currentPhaseName: phase.name,
        status: phase.stageNumber === 20 && parsed.data.status === "COMPLETED" ? "COMPLETED" : "IN_PROGRESS",
      },
    });
  }

  await writeAuditLog({
    userId: user?.id,
    action: "PROJECT_STAGE_UPDATED",
    entityType: "ProjectPhase",
    entityId: phase.id,
    details: { projectId: context.params.id, stageNumber: phase.stageNumber, status: parsed.data.status },
  });

  return NextResponse.json({ phase: updatedPhase });
}
