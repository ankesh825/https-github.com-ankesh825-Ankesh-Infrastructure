import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { PROJECT_LIFECYCLE_STAGES } from "@/lib/constants";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isCompanyWide =
    user.roles.includes("FOUNDER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "projects:write");

  const projects = await prisma.project.findMany({
    where: isCompanyWide
      ? { deletedAt: null }
      : user.customerId
      ? { deletedAt: null, customerId: user.customerId }
      : { deletedAt: null, members: { some: { userId: user.id } } },
    include: {
      manager: { select: { id: true, name: true } },
      customer: { include: { user: { select: { name: true, email: true } } } },
      _count: { select: { tasks: true, phases: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ projects });
}

const createProjectSchema = z.object({
  name: z.string().min(3).max(160),
  category: z.enum(["PETROL_PUMP", "COMMERCIAL", "RESIDENTIAL", "INDUSTRIAL", "ARCHITECTURE", "INTERIORS", "CONSULTANCY"]),
  location: z.string().min(2).max(160),
  plotAreaSqFt: z.coerce.number().nonnegative().optional(),
  budget: z.coerce.number().nonnegative().default(0),
  description: z.string().max(2000).optional(),
  customerId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Project write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project payload.", issues: parsed.error.issues }, { status: 400 });
  }

  const departments = await prisma.department.findMany();
  const deptByCode = Object.fromEntries(departments.map((d) => [d.code, d.id]));
  const projectCode = `AI-${parsed.data.category.slice(0, 2)}-${Date.now().toString().slice(-5)}`;

  const project = await prisma.project.create({
    data: {
      projectCode,
      name: parsed.data.name.trim(),
      category: parsed.data.category,
      location: parsed.data.location.trim(),
      plotAreaSqFt: parsed.data.plotAreaSqFt ?? null,
      budget: parsed.data.budget,
      customerId: parsed.data.customerId || null,
      managerId: user!.id,
      currentStageNum: 1,
      currentPhaseName: "Inquiry",
      status: "PLANNING",
      description: parsed.data.description?.trim() || null,
      phases: {
        create: PROJECT_LIFECYCLE_STAGES.map((st) => ({
          stageNumber: st.stageNumber,
          name: st.name,
          departmentId: deptByCode[st.deptCode] ?? null,
          assignedUserId: st.stageNumber === 1 ? user!.id : null,
          status: st.stageNumber === 1 ? "IN_PROGRESS" : "PENDING",
          approvalStatus: "PENDING",
        })),
      },
    },
    include: { phases: true },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "PROJECT_CREATED",
    entityType: "Project",
    entityId: project.id,
    details: { projectCode, name: project.name, category: project.category },
  });

  return NextResponse.json({ project }, { status: 201 });
}
