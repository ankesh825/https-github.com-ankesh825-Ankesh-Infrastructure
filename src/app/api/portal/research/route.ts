import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { runPublicWebResearchTask } from "@/lib/research-engine";
import { writeAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, "research:run") && !hasPermission(user, "research:approve")) {
    return NextResponse.json({ error: "Research permission required." }, { status: 403 });
  }

  const tasks = await prisma.researchTask.findMany({
    include: {
      sources: { orderBy: { accessedAt: "desc" } },
      records: { orderBy: { accessedAt: "desc" } },
      requestedBy: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tasks });
}

const createResearchSchema = z.object({
  title: z.string().min(3).max(160),
  category: z.enum([
    "PETROL_PUMP_INDUSTRY",
    "ARCHITECTURE_FIRMS",
    "SUPPLIERS",
    "GOVERNMENT_GUIDELINES",
    "COMPETITORS",
    "BIM_TECH",
  ]),
  urls: z.array(z.string().min(4).max(300)).min(1).max(10),
  schedule: z.enum(["ON_DEMAND", "DAILY", "WEEKLY", "MONTHLY"]).default("ON_DEMAND"),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "research:run")) {
    return NextResponse.json({ error: "Research execution permission required." }, { status: 403 });
  }

  const rl = checkRateLimit(`research:${user!.id}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Research rate limit reached. Please wait a minute." }, { status: 429 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = createResearchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid research parameters.", issues: parsed.error.issues }, { status: 400 });
  }

  const task = await prisma.researchTask.create({
    data: {
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      queryOrUrls: parsed.data.urls.join("\n"),
      schedule: parsed.data.schedule,
      status: "QUEUED",
      requestedById: user!.id,
    },
  });

  await writeAuditLog({
    userId: user?.id,
    action: "RESEARCH_TASK_STARTED",
    entityType: "ResearchTask",
    entityId: task.id,
    details: { title: task.title, urlCount: parsed.data.urls.length },
  });

  const completedTask = await runPublicWebResearchTask(task.id, parsed.data.urls);
  return NextResponse.json({ task: completedTask }, { status: 201 });
}

const verifyRecordSchema = z.object({
  recordId: z.string(),
  verificationStatus: z.enum(["APPROVED", "REJECTED"]),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "research:approve")) {
    return NextResponse.json({ error: "Founder/Manager approval permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = verifyRecordSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid verification update." }, { status: 400 });

  const updated = await prisma.researchRecord.update({
    where: { id: parsed.data.recordId },
    data: {
      verificationStatus: parsed.data.verificationStatus,
      approvedById: user?.id,
    },
  });

  await writeAuditLog({
    userId: user?.id,
    action: `RESEARCH_RECORD_${parsed.data.verificationStatus}`,
    entityType: "ResearchRecord",
    entityId: updated.id,
    details: { sourcePageUrl: updated.sourcePageUrl },
  });

  return NextResponse.json({ record: updated });
}
