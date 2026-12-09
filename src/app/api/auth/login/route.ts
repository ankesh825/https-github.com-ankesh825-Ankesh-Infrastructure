import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  clearLoginFailures,
  getLoginLockStatus,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { captureException, logStructured } from "@/lib/security";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const lockKey = `${ip}:${email}`;
    const lockState = getLoginLockStatus(lockKey);
    if (lockState.locked) {
      logStructured("warn", "LOGIN_LOCKOUT_BLOCKED", { ip, email, retryAfterSeconds: lockState.retryAfterSeconds });
      return NextResponse.json(
        { error: `Account temporarily locked due to repeated failed attempts. Retry in ${lockState.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(lockState.retryAfterSeconds) } }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      recordFailedLogin(lockKey);
      await writeAuditLog({
        action: "USER_LOGIN_FAILED",
        entityType: "User",
        details: { email, reason: "Not found or inactive" },
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      const failState = recordFailedLogin(lockKey);
      await writeAuditLog({
        userId: user.id,
        action: "USER_LOGIN_FAILED",
        entityType: "User",
        entityId: user.id,
        details: { reason: "Bad password", attempts: failState.attempts },
        ipAddress: ip,
      });
      if (failState.locked) {
        return NextResponse.json(
          { error: `Too many invalid attempts. Locked for ${failState.retryAfterSeconds}s.` },
          { status: 429, headers: { "Retry-After": String(failState.retryAfterSeconds) } }
        );
      }
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    clearLoginFailures(lockKey);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await createSessionToken(user.id);
    await setSessionCookie(token);

    const roles = user.userRoles.map((ur) => ur.role.code);
    await writeAuditLog({
      userId: user.id,
      action: "USER_LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
      details: { roles },
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles,
      },
    });
  } catch (err) {
    captureException(err, { route: "/api/auth/login" });
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
