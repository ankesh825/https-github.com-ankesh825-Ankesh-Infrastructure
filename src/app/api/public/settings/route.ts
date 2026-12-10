import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const rows = await prisma.systemSetting.findMany();
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}

const updateSchema = z.object({
  settings: z.record(z.string().max(500)),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "founder:manage")) {
    return NextResponse.json({ error: "Founder permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  for (const [key, value] of Object.entries(parsed.data.settings)) {
    await prisma.systemSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  await writeAuditLog({
    userId: user?.id,
    action: "SYSTEM_SETTINGS_UPDATED",
    entityType: "SystemSetting",
    details: { keys: Object.keys(parsed.data.settings) },
  });

  return NextResponse.json({ ok: true });
}
