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
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "projects:write");

  const where = isStaff ? {} : { project: { customerId: user.customerId ?? "__none__" } };

  const [items, projects] = await Promise.all([
    prisma.facilityMaintenance.findMany({
      where,
      include: { project: { select: { id: true, projectCode: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({
      where: isStaff ? { deletedAt: null } : { deletedAt: null, customerId: user.customerId ?? "__none__" },
      select: { id: true, projectCode: true, name: true },
    }),
  ]);

  return NextResponse.json({ items, projects });
}

const createSchema = z.object({
  projectId: z.string(),
  equipmentOrArea: z.string().min(2).max(200),
  warrantyProvider: z.string().max(150).optional(),
  warrantyExpiry: z.string().optional(),
  nextServiceDate: z.string().optional(),
  serviceNotes: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:write"))) {
    return NextResponse.json({ error: "Authorized staff permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid facility schedule payload." }, { status: 400 });

  const item = await prisma.facilityMaintenance.create({
    data: {
      projectId: parsed.data.projectId,
      equipmentOrArea: parsed.data.equipmentOrArea.trim(),
      warrantyProvider: parsed.data.warrantyProvider?.trim() || null,
      warrantyExpiry: parsed.data.warrantyExpiry ? new Date(parsed.data.warrantyExpiry) : null,
      nextServiceDate: parsed.data.nextServiceDate ? new Date(parsed.data.nextServiceDate) : null,
      serviceNotes: parsed.data.serviceNotes?.trim() || null,
      status: "SCHEDULED",
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: "FACILITY_MAINTENANCE_SCHEDULED",
    entityType: "FacilityMaintenance",
    entityId: item.id,
  });

  return NextResponse.json({ item }, { status: 201 });
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(["SCHEDULED", "COMPLETED", "OVERDUE"]),
  serviceNotes: z.string().max(1000).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:write"))) {
    return NextResponse.json({ error: "Authorized staff permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });

  const updated = await prisma.facilityMaintenance.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      ...(parsed.data.serviceNotes !== undefined ? { serviceNotes: parsed.data.serviceNotes } : {}),
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: `FACILITY_STATUS_${updated.status}`,
    entityType: "FacilityMaintenance",
    entityId: updated.id,
  });

  return NextResponse.json({ item: updated });
}
