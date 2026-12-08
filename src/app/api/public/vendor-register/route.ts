import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, hashPassword, setSessionCookie } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";

const vendorSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  password: z.string().min(8).max(100),
  companyName: z.string().min(2).max(140),
  vendorType: z.enum(["SUPPLIER", "CONTRACTOR", "CONSULTANT"]),
  serviceCategories: z.string().min(2).max(300),
  gstNumber: z.string().max(30).optional(),
  panNumber: z.string().max(20).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`vendor_reg:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = vendorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid vendor registration details.", issues: parsed.error.issues }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    }

    const roleCode = parsed.data.vendorType === "CONTRACTOR" ? "CONTRACTOR" : "VENDOR";
    const role = await prisma.role.findUnique({ where: { code: roleCode } });
    if (!role) {
      return NextResponse.json({ error: "Vendor role unavailable." }, { status: 500 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name.trim(),
        phone: parsed.data.phone.trim(),
        passwordHash,
        userRoles: { create: { roleId: role.id } },
        vendorProfile: {
          create: {
            companyName: parsed.data.companyName.trim(),
            vendorType: parsed.data.vendorType,
            serviceCategories: parsed.data.serviceCategories.trim(),
            gstNumber: parsed.data.gstNumber?.trim() || null,
            panNumber: parsed.data.panNumber?.trim() || null,
            city: parsed.data.city?.trim() || null,
            state: parsed.data.state?.trim() || null,
            verificationStatus: "PENDING", // Never auto-verified!
          },
        },
      },
      include: { vendorProfile: true },
    });

    const token = await createSessionToken(user.id);
    await setSessionCookie(token);

    await writeAuditLog({
      userId: user.id,
      action: "VENDOR_REGISTERED_PENDING_VERIFICATION",
      entityType: "Vendor",
      entityId: user.vendorProfile?.id,
      details: { companyName: parsed.data.companyName, vendorType: parsed.data.vendorType },
      ipAddress: ip,
    });

    return NextResponse.json({
      vendor: {
        id: user.vendorProfile?.id,
        companyName: user.vendorProfile?.companyName,
        verificationStatus: user.vendorProfile?.verificationStatus,
      },
    }, { status: 201 });
  } catch (err) {
    console.error("Vendor registration error:", err);
    return NextResponse.json({ error: "Vendor registration failed." }, { status: 500 });
  }
}
