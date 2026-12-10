import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (hasPermission(user, "vendors:approve") || user.roles.includes("FOUNDER") || user.roles.includes("PROCUREMENT_MANAGER")) {
    const vendors = await prisma.vendor.findMany({
      include: {
        user: { select: { name: true, email: true, phone: true } },
        documents: true,
        purchaseOrders: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ vendors });
  }

  if (user.vendorId) {
    const vendor = await prisma.vendor.findUnique({
      where: { id: user.vendorId },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        documents: true,
        purchaseOrders: { include: { project: { select: { name: true, projectCode: true } } } },
      },
    });
    return NextResponse.json({ vendors: vendor ? [vendor] : [] });
  }

  return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
}

const approveSchema = z.object({
  vendorId: z.string(),
  verificationStatus: z.enum(["UNDER_REVIEW", "VERIFIED", "REJECTED"]),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!hasPermission(user, "vendors:approve")) {
    return NextResponse.json({ error: "Vendor approval permission required." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = approveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid vendor verification update." }, { status: 400 });
  }

  const updated = await prisma.vendor.update({
    where: { id: parsed.data.vendorId },
    data: {
      verificationStatus: parsed.data.verificationStatus,
      verifiedById: parsed.data.verificationStatus === "VERIFIED" ? user?.id : null,
      verifiedAt: parsed.data.verificationStatus === "VERIFIED" ? new Date() : null,
    },
  });

  await writeAuditLog({
    userId: user?.id,
    action: `VENDOR_${parsed.data.verificationStatus}`,
    entityType: "Vendor",
    entityId: updated.id,
    details: { companyName: updated.companyName },
  });

  return NextResponse.json({ vendor: updated });
}
