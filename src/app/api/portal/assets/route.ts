import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (!user.roles.includes("FOUNDER") && !hasPermission(user, "projects:read"))) {
    return NextResponse.json({ error: "Authorized staff access required." }, { status: 403 });
  }

  const assets = await prisma.asset.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ assets });
}

const createAssetSchema = z.object({
  name: z.string().min(2).max(150),
  assetType: z.enum(["MACHINERY", "VEHICLE", "TOOL", "OFFICE_ASSET"]),
  assignedProject: z.string().max(100).optional(),
  nextMaintenanceAt: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Asset management permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = createAssetSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid asset payload." }, { status: 400 });

  const assetCode = `AST-${Date.now().toString().slice(-6)}`;
  const asset = await prisma.asset.create({
    data: {
      assetCode,
      name: parsed.data.name.trim(),
      assetType: parsed.data.assetType,
      status: parsed.data.assignedProject ? "ALLOCATED" : "AVAILABLE",
      assignedProject: parsed.data.assignedProject?.trim() || null,
      nextMaintenanceAt: parsed.data.nextMaintenanceAt ? new Date(parsed.data.nextMaintenanceAt) : null,
    },
  });

  await writeAuditLog({
    userId: user!.id,
    action: "ASSET_REGISTERED",
    entityType: "Asset",
    entityId: asset.id,
    details: { assetCode, name: asset.name },
  });

  return NextResponse.json({ asset }, { status: 201 });
}

const patchAssetSchema = z.object({
  id: z.string(),
  status: z.enum(["AVAILABLE", "ALLOCATED", "MAINTENANCE", "RETIRED"]),
  assignedProject: z.string().max(100).nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "projects:write")) {
    return NextResponse.json({ error: "Asset update permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchAssetSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid asset update." }, { status: 400 });

  const updated = await prisma.asset.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      ...(parsed.data.assignedProject !== undefined ? { assignedProject: parsed.data.assignedProject } : {}),
    },
  });

  await writeAuditLog({
    userId: user!.id,
    action: "ASSET_STATUS_UPDATED",
    entityType: "Asset",
    entityId: updated.id,
    details: { status: updated.status },
  });

  return NextResponse.json({ asset: updated });
}
