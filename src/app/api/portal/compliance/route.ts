import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, "compliance:read")) {
    return NextResponse.json({ error: "Compliance read permission required." }, { status: 403 });
  }

  const records = await prisma.complianceRecord.findMany({
    include: { project: { select: { id: true, name: true, projectCode: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ records });
}

const complianceSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(3).max(200),
  category: z.enum(["LICENSE", "INSURANCE", "PROFESSIONAL_CREDENTIAL", "SAFETY_INSPECTION", "STATUTORY_TRACKING"]),
  authority: z.string().max(150).optional(),
  status: z.enum(["REQUIRED", "SUBMITTED", "UNDER_REVIEW", "VERIFIED", "REJECTED", "EXPIRED"]),
  referenceNo: z.string().max(80).optional(),
  expiryDate: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "compliance:write")) {
    return NextResponse.json({ error: "Compliance write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = complianceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid compliance record." }, { status: 400 });
  }

  const record = await prisma.complianceRecord.create({
    data: {
      projectId: parsed.data.projectId || null,
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      authority: parsed.data.authority?.trim() || null,
      status: parsed.data.status,
      referenceNo: parsed.data.referenceNo?.trim() || null,
      expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : null,
      notes: parsed.data.notes?.trim() || "Tracked for documentation purposes only; not a government approval.",
    },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "COMPLIANCE_RECORD_CREATED",
    entityType: "ComplianceRecord",
    entityId: record.id,
    details: { title: record.title, status: record.status },
  });

  return NextResponse.json({ record }, { status: 201 });
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(["REQUIRED", "SUBMITTED", "UNDER_REVIEW", "VERIFIED", "REJECTED", "EXPIRED"]),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "compliance:write")) {
    return NextResponse.json({ error: "Compliance write permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const updated = await prisma.complianceRecord.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "COMPLIANCE_STATUS_UPDATED",
    entityType: "ComplianceRecord",
    entityId: updated.id,
    details: { status: updated.status },
  });

  return NextResponse.json({ record: updated });
}
