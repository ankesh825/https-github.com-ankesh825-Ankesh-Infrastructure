import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { isSafeHttpOrRelativeUrl, readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const canBroadcast = user.roles.includes("FOUNDER") || hasPermission(user, "projects:write");

  const [notifications, recipients] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    canBroadcast
      ? prisma.user.findMany({
          where: { isActive: true, deletedAt: null },
          select: { id: true, name: true, email: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({ notifications, recipients });
}

const sendSchema = z.object({
  recipientId: z.string(),
  title: z.string().min(2).max(150),
  message: z.string().min(2).max(1500),
  link: z
    .string()
    .max(200)
    .refine((v) => !v || isSafeHttpOrRelativeUrl(v), "Link must be a safe http(s) or relative path.")
    .optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:write"))) {
    return NextResponse.json({ error: "Staff communication permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid message payload." }, { status: 400 });

  const notification = await prisma.notification.create({
    data: {
      userId: parsed.data.recipientId,
      title: `${parsed.data.title.trim()} (From ${user.name})`,
      message: parsed.data.message.trim(),
      link: parsed.data.link?.trim() || "/portal/notifications",
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: "INTERNAL_MESSAGE_SENT",
    entityType: "Notification",
    entityId: notification.id,
    details: { recipientId: parsed.data.recipientId },
  });

  return NextResponse.json({ notification }, { status: 201 });
}

const markSchema = z.object({
  notificationId: z.string().optional(),
  markAll: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = markSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  if (parsed.data.markAll) {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.notificationId) {
    await prisma.notification.updateMany({
      where: { id: parsed.data.notificationId, userId: user.id },
      data: { isRead: true },
    });
  }

  return NextResponse.json({ ok: true });
}
