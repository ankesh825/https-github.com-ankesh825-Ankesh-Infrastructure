import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { captureException } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  const authSecret = process.env.AUTH_SECRET?.trim() || "";
  const authConfigured =
    process.env.NODE_ENV !== "production" ||
    (authSecret.length >= 32 && !authSecret.includes("change-in-production") && !authSecret.includes("replace-with"));

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        dbLatencyMs: Date.now() - startedAt,
        authConfigured,
        timestamp: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    captureException(err, { route: "/api/health" });
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
