import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const canSeeDrafts = user.roles.includes("FOUNDER") || hasPermission(user, "projects:write");
  const articles = await prisma.knowledgeArticle.findMany({
    where: canSeeDrafts ? {} : { status: "APPROVED" },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ articles });
}

const sopSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_ARTICLE"),
    title: z.string().min(3).max(200),
    category: z.enum(["SOP", "CHECKLIST", "QUALITY_MANUAL", "SAFETY_MANUAL", "ENGINEERING_REF", "POLICY"]),
    department: z.string().min(2).max(100),
    content: z.string().min(10).max(5000),
  }),
  z.object({
    action: z.literal("APPROVE_ARTICLE"),
    articleId: z.string(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = sopSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid SOP payload." }, { status: 400 });

  if (parsed.data.action === "APPROVE_ARTICLE") {
    if (!user.roles.includes("FOUNDER") && !user.roles.includes("OPERATIONS_MANAGER")) {
      return NextResponse.json({ error: "Only Founder or Operations Manager can publish official SOPs." }, { status: 403 });
    }
    const updated = await prisma.knowledgeArticle.update({
      where: { id: parsed.data.articleId },
      data: { status: "APPROVED", approvedById: user.id },
    });
    await writeAuditLog({
      userId: user.id,
      action: "KNOWLEDGE_SOP_APPROVED",
      entityType: "KnowledgeArticle",
      entityId: updated.id,
    });
    return NextResponse.json({ article: updated });
  }

  if (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Staff permission required to draft SOPs." }, { status: 403 });
  }

  const code = `SOP-${Date.now().toString().slice(-5)}`;
  const article = await prisma.knowledgeArticle.create({
    data: {
      code,
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      department: parsed.data.department.trim(),
      content: parsed.data.content.trim(),
      status: "DRAFT",
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: "KNOWLEDGE_DRAFT_CREATED",
    entityType: "KnowledgeArticle",
    entityId: article.id,
  });

  return NextResponse.json({ article }, { status: 201 });
}
