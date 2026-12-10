import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { isSafeHttpOrRelativeUrl } from "@/lib/security";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isStaff =
    user.roles.includes("FOUNDER") ||
    user.roles.includes("OPERATIONS_MANAGER") ||
    hasPermission(user, "projects:write");

  const projectFilter = isStaff ? {} : { project: { customerId: user.customerId ?? "__none__" } };

  const [documents, contracts, proposals, projects] = await Promise.all([
    prisma.projectDocument.findMany({
      where: projectFilter,
      include: { project: { select: { projectCode: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contract.findMany({
      where: projectFilter,
      include: { project: { select: { projectCode: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.proposal.findMany({
      where: isStaff ? {} : { project: { customerId: user.customerId ?? "__none__" } },
      include: { project: { select: { projectCode: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({
      where: isStaff ? { deletedAt: null } : { deletedAt: null, customerId: user.customerId ?? "__none__" },
      select: { id: true, projectCode: true, name: true },
    }),
  ]);

  return NextResponse.json({ documents, contracts, proposals, projects });
}

const docActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_DOCUMENT"),
    projectId: z.string(),
    title: z.string().min(3).max(200),
    category: z.enum([
      "PROPOSAL",
      "DRAWING",
      "BOQ",
      "CONTRACT",
      "INVOICE",
      "INSPECTION",
      "COMPLIANCE",
      "SITE_REPORT",
      "HANDOVER",
    ]),
    fileUrl: z
      .string()
      .min(3)
      .max(500)
      .refine(isSafeHttpOrRelativeUrl, "File URL must use https://, http://, or a safe relative path."),
    version: z.coerce.number().int().positive().default(1),
    expiryDate: z.string().optional(),
  }),
  z.object({
    action: z.literal("UPDATE_DOC_APPROVAL"),
    documentId: z.string(),
    approvalStatus: z.enum([
      "DRAFT",
      "INTERNAL_REVIEW",
      "PROFESSIONAL_REVIEW",
      "CUSTOMER_REVIEW",
      "APPROVED",
      "SUPERSEDED",
    ]),
  }),
  z.object({
    action: z.literal("CREATE_CONTRACT"),
    projectId: z.string(),
    title: z.string().min(3).max(200),
    partyType: z.enum(["CUSTOMER", "VENDOR", "CONTRACTOR"]),
    contractValue: z.coerce.number().nonnegative(),
    documentUrl: z
      .string()
      .max(500)
      .refine((v) => !v || isSafeHttpOrRelativeUrl(v), "Document URL must be safe.")
      .optional(),
  }),
  z.object({
    action: z.literal("APPROVE_CONTRACT"),
    contractId: z.string(),
  }),
  z.object({
    action: z.literal("CREATE_PROPOSAL"),
    projectId: z.string(),
    title: z.string().min(3).max(200),
    scopeSummary: z.string().min(5).max(2000),
    estimatedTotal: z.coerce.number().nonnegative(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = docActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid document control payload.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.action === "APPROVE_CONTRACT") {
    if (!user.roles.includes("FOUNDER") && !hasPermission(user, "founder:manage")) {
      return NextResponse.json({ error: "Only Founder authority can approve formal contracts." }, { status: 403 });
    }
    const updated = await prisma.contract.update({
      where: { id: parsed.data.contractId },
      data: {
        status: "ACTIVE",
        approvedById: user.id,
        approvedAt: new Date(),
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "CONTRACT_APPROVED_ACTIVE",
      entityType: "Contract",
      entityId: updated.id,
      details: { contractCode: updated.contractCode, contractValue: updated.contractValue },
    });
    return NextResponse.json({ contract: updated });
  }

  if (!hasPermission(user, "projects:write") && !hasPermission(user, "design:write")) {
    return NextResponse.json({ error: "Project or Design write permission required." }, { status: 403 });
  }

  if (parsed.data.action === "CREATE_DOCUMENT") {
    const doc = await prisma.projectDocument.create({
      data: {
        projectId: parsed.data.projectId,
        title: parsed.data.title.trim(),
        category: parsed.data.category,
        fileUrl: parsed.data.fileUrl.trim(),
        version: parsed.data.version,
        approvalStatus: "DRAFT",
        expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : null,
        uploadedById: user.id,
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "PROJECT_DOCUMENT_INDEXED",
      entityType: "ProjectDocument",
      entityId: doc.id,
      details: { title: doc.title, category: doc.category, version: doc.version },
    });
    return NextResponse.json({ document: doc }, { status: 201 });
  }

  if (parsed.data.action === "UPDATE_DOC_APPROVAL") {
    if (
      (parsed.data.approvalStatus === "PROFESSIONAL_REVIEW" ||
        parsed.data.approvalStatus === "APPROVED") &&
      !hasPermission(user, "design:verify") &&
      !user.roles.includes("FOUNDER")
    ) {
      return NextResponse.json(
        { error: "Authorized professional sign-off (design:verify) or Founder authority required." },
        { status: 403 }
      );
    }
    const updated = await prisma.projectDocument.update({
      where: { id: parsed.data.documentId },
      data: { approvalStatus: parsed.data.approvalStatus },
    });
    await writeAuditLog({
      userId: user.id,
      action: `DOCUMENT_${parsed.data.approvalStatus}`,
      entityType: "ProjectDocument",
      entityId: updated.id,
    });
    return NextResponse.json({ document: updated });
  }

  if (parsed.data.action === "CREATE_CONTRACT") {
    const contractCode = `CNT-${Date.now().toString().slice(-6)}`;
    const contract = await prisma.contract.create({
      data: {
        contractCode,
        projectId: parsed.data.projectId,
        title: parsed.data.title.trim(),
        partyType: parsed.data.partyType,
        contractValue: parsed.data.contractValue,
        documentUrl: parsed.data.documentUrl?.trim() || null,
        status: "PENDING_APPROVAL",
      },
    });
    await writeAuditLog({
      userId: user.id,
      action: "CONTRACT_DRAFTED",
      entityType: "Contract",
      entityId: contract.id,
    });
    return NextResponse.json({ contract }, { status: 201 });
  }

  // CREATE_PROPOSAL
  const proposalCode = `PRP-${Date.now().toString().slice(-6)}`;
  const proposal = await prisma.proposal.create({
    data: {
      proposalCode,
      projectId: parsed.data.projectId,
      title: parsed.data.title.trim(),
      scopeSummary: parsed.data.scopeSummary.trim(),
      estimatedTotal: parsed.data.estimatedTotal,
      status: "DRAFT",
    },
  });
  await writeAuditLog({
    userId: user.id,
    action: "PROPOSAL_CREATED",
    entityType: "Proposal",
    entityId: proposal.id,
  });
  return NextResponse.json({ proposal }, { status: 201 });
}
