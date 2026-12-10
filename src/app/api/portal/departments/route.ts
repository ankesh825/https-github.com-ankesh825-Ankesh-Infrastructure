import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [departments, users] = await Promise.all([
    prisma.department.findMany({
      include: {
        headUser: { select: { id: true, name: true, email: true } },
        _count: { select: { employees: true, projectPhases: true } },
      },
      orderBy: { code: "asc" },
    }),
    hasPermission(user, "departments:manage")
      ? prisma.user.findMany({
          where: { isActive: true, deletedAt: null },
          select: { id: true, name: true, email: true },
        })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({ departments, candidateUsers: users });
}

const patchDeptSchema = z.object({
  departmentId: z.string(),
  headUserId: z.string().nullable(),
  responsibilities: z.string().max(1000).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "departments:manage")) {
    return NextResponse.json({ error: "Department management permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchDeptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid department update payload." }, { status: 400 });
  }

  const updated = await prisma.department.update({
    where: { id: parsed.data.departmentId },
    data: {
      headUserId: parsed.data.headUserId,
      isVacant: !parsed.data.headUserId,
      ...(parsed.data.responsibilities ? { responsibilities: parsed.data.responsibilities } : {}),
    },
    include: { headUser: { select: { id: true, name: true, email: true } } },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "DEPARTMENT_HEAD_UPDATED",
    entityType: "Department",
    entityId: updated.id,
    details: { code: updated.code, headUserId: parsed.data.headUserId, isVacant: updated.isVacant },
  });

  return NextResponse.json({ department: updated });
}
