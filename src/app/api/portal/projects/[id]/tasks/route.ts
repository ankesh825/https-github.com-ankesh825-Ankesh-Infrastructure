import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_TASK"),
    title: z.string().min(2).max(200),
    description: z.string().max(1000).optional(),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
    dueDate: z.string().optional(),
  }),
  z.object({
    action: z.literal("UPDATE_TASK_STATUS"),
    taskId: z.string(),
    status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE", "BLOCKED"]),
  }),
  z.object({
    action: z.literal("CREATE_RISK"),
    title: z.string().min(2).max(200),
    severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
    mitigation: z.string().max(1000).optional(),
  }),
  z.object({
    action: z.literal("UPDATE_RISK_STATUS"),
    riskId: z.string(),
    status: z.enum(["OPEN", "MITIGATING", "CLOSED"]),
  }),
]);

export async function POST(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await getSessionUser();
  if (!hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Project write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid task/risk payload." }, { status: 400 });

  if (parsed.data.action === "CREATE_TASK") {
    const task = await prisma.task.create({
      data: {
        projectId: context.params.id,
        title: parsed.data.title.trim(),
        description: parsed.data.description?.trim() || null,
        priority: parsed.data.priority,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        assigneeId: user!.id,
      },
    });
    await writeAuditLog({
      userId: user!.id,
      action: "PROJECT_TASK_CREATED",
      entityType: "Task",
      entityId: task.id,
    });
    return NextResponse.json({ task }, { status: 201 });
  }

  if (parsed.data.action === "UPDATE_TASK_STATUS") {
    const task = await prisma.task.update({
      where: { id: parsed.data.taskId },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ task });
  }

  if (parsed.data.action === "CREATE_RISK") {
    const risk = await prisma.projectRisk.create({
      data: {
        projectId: context.params.id,
        title: parsed.data.title.trim(),
        severity: parsed.data.severity,
        mitigation: parsed.data.mitigation?.trim() || null,
      },
    });
    await writeAuditLog({
      userId: user!.id,
      action: "PROJECT_RISK_LOGGED",
      entityType: "ProjectRisk",
      entityId: risk.id,
    });
    return NextResponse.json({ risk }, { status: 201 });
  }

  const risk = await prisma.projectRisk.update({
    where: { id: parsed.data.riskId },
    data: { status: parsed.data.status },
  });
  return NextResponse.json({ risk });
}
