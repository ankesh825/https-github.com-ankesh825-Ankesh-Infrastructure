import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, hashPassword, setSessionCookie } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(7).max(20).optional(),
  password: z.string().min(8).max(100),
  companyName: z.string().max(120).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid registration input.", issues: parsed.error.issues }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const customerRole = await prisma.role.findUnique({ where: { code: "CUSTOMER" } });
    if (!customerRole) {
      return NextResponse.json({ error: "System roles not initialized." }, { status: 500 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const createdUser = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name.trim(),
        phone: parsed.data.phone?.trim() ?? null,
        passwordHash,
        userRoles: {
          create: { roleId: customerRole.id },
        },
        customerProfile: {
          create: {
            companyName: parsed.data.companyName?.trim() || null,
            city: parsed.data.city?.trim() || null,
            state: parsed.data.state?.trim() || null,
          },
        },
      },
    });

    const token = await createSessionToken(createdUser.id);
    await setSessionCookie(token);

    await writeAuditLog({
      userId: createdUser.id,
      action: "CUSTOMER_REGISTERED",
      entityType: "User",
      entityId: createdUser.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: createdUser.id,
        email: createdUser.email,
        name: createdUser.name,
        roles: ["CUSTOMER"],
      },
    }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
