import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ revisions: [] });
  }

  const where =
    user.roles.includes("FOUNDER") || hasPermission(user, "design:write") || hasPermission(user, "projects:write")
      ? {}
      : {
          OR: [
            { project: { customerId: user.customerId ?? "__none__" } },
            { createdById: user.id },
          ],
        };

  const revisions = await prisma.designRevision.findMany({
    where,
    include: {
      project: { select: { id: true, name: true, projectCode: true } },
      createdBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ revisions });
}

const createDesignSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(3).max(150),
  conceptStyle: z.enum(["MODERN", "PREMIUM", "MINIMALIST", "HIGHWAY", "URBAN", "COMPACT"]),
  configJson: z.string().min(2).max(4000),
  customerNotes: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to save design revisions." }, { status: 401 });
  }

  const isStaff =
    user.roles.includes("FOUNDER") ||
    hasPermission(user, "design:write") ||
    hasPermission(user, "projects:write");

  if (!isStaff && !user.customerId) {
    return NextResponse.json({ error: "Authorized design or client role required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const parsed = createDesignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid design revision payload." }, { status: 400 });
  }

  if (parsed.data.projectId && !isStaff) {
    const project = await prisma.project.findUnique({
      where: { id: parsed.data.projectId },
      select: { customerId: true },
    });
    if (!project || project.customerId !== user.customerId) {
      return NextResponse.json({ error: "Cannot attach revision to an unassigned project." }, { status: 403 });
    }
  }

  const latestCount = await prisma.designRevision.count({
    where: parsed.data.projectId ? { projectId: parsed.data.projectId } : {},
  });

  const revision = await prisma.designRevision.create({
    data: {
      projectId: parsed.data.projectId || null,
      createdById: user.id,
      title: parsed.data.title.trim(),
      conceptStyle: parsed.data.conceptStyle,
      revisionNumber: latestCount + 1,
      approvalLabel: "CONCEPTUAL_DESIGN", // Always starts conceptual; requires professional verification
      configJson: parsed.data.configJson,
      customerNotes: parsed.data.customerNotes?.trim() || null,
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: "DESIGN_REVISION_SAVED",
    entityType: "DesignRevision",
    entityId: revision.id,
    details: { title: revision.title, conceptStyle: revision.conceptStyle },
  });

  return NextResponse.json({ revision }, { status: 201 });
}

const patchDesignSchema = z.object({
  id: z.string(),
  approvalLabel: z.enum(["CONCEPTUAL_DESIGN", "UNDER_REVIEW", "PROFESSIONALLY_VERIFIED", "APPROVED"]),
  customerNotes: z.string().max(1000).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchDesignSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });

  const existing = await prisma.designRevision.findUnique({
    where: { id: parsed.data.id },
    include: { project: { select: { customerId: true } } },
  });
  if (!existing) return NextResponse.json({ error: "Design revision not found." }, { status: 404 });

  const isStaff = user.roles.includes("FOUNDER") || hasPermission(user, "design:write") || hasPermission(user, "design:verify");
  const isOwnerCustomer = user.customerId && existing.project?.customerId === user.customerId;
  if (!isStaff && !isOwnerCustomer) {
    return NextResponse.json({ error: "Not authorized to update this design revision." }, { status: 403 });
  }

  if (
    (parsed.data.approvalLabel === "PROFESSIONALLY_VERIFIED" ||
      parsed.data.approvalLabel === "APPROVED") &&
    !hasPermission(user, "design:verify")
  ) {
    return NextResponse.json(
      { error: "Only qualified Engineering / Founder authorities (design:verify) can mark a design professionally verified." },
      { status: 403 }
    );
  }

  const updated = await prisma.designRevision.update({
    where: { id: parsed.data.id },
    data: {
      approvalLabel: parsed.data.approvalLabel,
      ...(parsed.data.customerNotes !== undefined ? { customerNotes: parsed.data.customerNotes } : {}),
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: "DESIGN_APPROVAL_UPDATED",
    entityType: "DesignRevision",
    entityId: updated.id,
    details: { approvalLabel: updated.approvalLabel },
  });

  return NextResponse.json({ revision: updated });
}
