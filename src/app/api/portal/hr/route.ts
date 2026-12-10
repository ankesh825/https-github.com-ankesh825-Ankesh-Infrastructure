import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (!hasPermission(user, "departments:manage") && !user.roles.includes("FOUNDER"))) {
    return NextResponse.json({ error: "HR / Founder permission required." }, { status: 403 });
  }

  const [employees, departments, roles, attendanceLogs, leaveRequests] = await Promise.all([
    prisma.employee.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            userRoles: { include: { role: { select: { code: true, name: true } } } },
          },
        },
        department: { select: { id: true, code: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.department.findMany({ orderBy: { code: "asc" } }),
    prisma.role.findMany({ where: { code: { notIn: ["CUSTOMER", "VENDOR"] } }, orderBy: { code: "asc" } }),
    prisma.attendanceLog.findMany({
      include: { employee: { include: { user: { select: { name: true } } } } },
      orderBy: { workDate: "desc" },
      take: 30,
    }),
    prisma.leaveRequest.findMany({
      include: { employee: { include: { user: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({ employees, departments, roles, attendanceLogs, leaveRequests });
}

const createEmployeeSchema = z.object({
  action: z.literal("ONBOARD_EMPLOYEE").optional(),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  password: z.string().min(8).max(100),
  designation: z.string().min(2).max(100),
  departmentId: z.string().optional(),
  roleCode: z.string(),
  salaryMonthly: z.coerce.number().nonnegative().optional(),
});

const hrActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("LOG_ATTENDANCE"),
    employeeId: z.string(),
    status: z.enum(["PRESENT", "REMOTE", "HALF_DAY", "ABSENT"]),
    notes: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("CREATE_LEAVE"),
    employeeId: z.string(),
    leaveType: z.enum(["CASUAL", "SICK", "EARNED"]),
    startDate: z.string(),
    endDate: z.string(),
    reason: z.string().min(3).max(500),
  }),
  z.object({
    action: z.literal("UPDATE_LEAVE_STATUS"),
    leaveId: z.string(),
    status: z.enum(["APPROVED", "REJECTED"]),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!hasPermission(user, "departments:manage") && !user.roles.includes("FOUNDER"))) {
    return NextResponse.json({ error: "HR / Founder permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const rawBody = body as Record<string, unknown>;

  if (rawBody.action && rawBody.action !== "ONBOARD_EMPLOYEE") {
    const parsedAction = hrActionSchema.safeParse(body);
    if (!parsedAction.success) {
      return NextResponse.json({ error: "Invalid HR action payload." }, { status: 400 });
    }

    if (parsedAction.data.action === "LOG_ATTENDANCE") {
      const log = await prisma.attendanceLog.create({
        data: {
          employeeId: parsedAction.data.employeeId,
          status: parsedAction.data.status,
          notes: parsedAction.data.notes?.trim() || null,
        },
      });
      await writeAuditLog({ userId: user.id, action: "ATTENDANCE_LOGGED", entityType: "AttendanceLog", entityId: log.id });
      return NextResponse.json({ attendanceLog: log }, { status: 201 });
    }

    if (parsedAction.data.action === "CREATE_LEAVE") {
      const leave = await prisma.leaveRequest.create({
        data: {
          employeeId: parsedAction.data.employeeId,
          leaveType: parsedAction.data.leaveType,
          startDate: new Date(parsedAction.data.startDate),
          endDate: new Date(parsedAction.data.endDate),
          reason: parsedAction.data.reason.trim(),
          status: "PENDING",
        },
      });
      await writeAuditLog({ userId: user.id, action: "LEAVE_REQUEST_CREATED", entityType: "LeaveRequest", entityId: leave.id });
      return NextResponse.json({ leaveRequest: leave }, { status: 201 });
    }

    const updatedLeave = await prisma.leaveRequest.update({
      where: { id: parsedAction.data.leaveId },
      data: { status: parsedAction.data.status, approvedById: user.id },
    });
    await writeAuditLog({
      userId: user.id,
      action: `LEAVE_${parsedAction.data.status}`,
      entityType: "LeaveRequest",
      entityId: updatedLeave.id,
    });
    return NextResponse.json({ leaveRequest: updatedLeave });
  }

  const parsed = createEmployeeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid employee onboarding data.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.roleCode === "FOUNDER" && !user.roles.includes("FOUNDER")) {
    return NextResponse.json({ error: "Only the Founder can assign FOUNDER role." }, { status: 403 });
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Email already exists." }, { status: 409 });

  const role = await prisma.role.findUnique({ where: { code: parsed.data.roleCode } });
  if (!role) return NextResponse.json({ error: "Invalid role." }, { status: 400 });

  const passwordHash = await hashPassword(parsed.data.password);
  const employeeCode = `EMP-${Date.now().toString().slice(-5)}`;

  const created = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name.trim(),
      phone: parsed.data.phone?.trim() || null,
      passwordHash,
      userRoles: { create: { roleId: role.id } },
      employeeProfile: {
        create: {
          employeeCode,
          designation: parsed.data.designation.trim(),
          departmentId: parsed.data.departmentId || null,
          joiningDate: new Date(),
          employmentStatus: "ACTIVE",
          salaryMonthly: parsed.data.salaryMonthly ?? null,
        },
      },
    },
    include: { employeeProfile: true },
  });

  await writeAuditLog({
    userId: user.id,
    action: "EMPLOYEE_ONBOARDED",
    entityType: "Employee",
    entityId: created.employeeProfile?.id,
    details: { employeeCode, roleCode: parsed.data.roleCode, departmentId: parsed.data.departmentId },
  });

  return NextResponse.json({ employee: created.employeeProfile }, { status: 201 });
}

const patchEmployeeSchema = z.object({
  employeeId: z.string(),
  employmentStatus: z.enum(["ACTIVE", "ON_LEAVE", "RESIGNED"]),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!hasPermission(user, "departments:manage") && !user.roles.includes("FOUNDER"))) {
    return NextResponse.json({ error: "HR / Founder permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchEmployeeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status update." }, { status: 400 });

  const updated = await prisma.employee.update({
    where: { id: parsed.data.employeeId },
    data: { employmentStatus: parsed.data.employmentStatus },
  });

  await writeAuditLog({
    userId: user.id,
    action: "EMPLOYEE_STATUS_UPDATED",
    entityType: "Employee",
    entityId: updated.id,
    details: { employmentStatus: updated.employmentStatus },
  });

  return NextResponse.json({ employee: updated });
}
