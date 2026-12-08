import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, "audit:read")) {
    return NextResponse.json({ error: "Audit log permission required." }, { status: 403 });
  }

  const logs = await prisma.auditLog.findMany({
    take: 100,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json({ logs });
}
