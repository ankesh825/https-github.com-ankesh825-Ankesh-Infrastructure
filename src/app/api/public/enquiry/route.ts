import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";

const enquirySchema = z.object({
  contactName: z.string().min(2).max(100),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(7).max(20),
  companyName: z.string().max(120).optional(),
  category: z.enum([
    "PETROL_PUMP",
    "COMMERCIAL",
    "RESIDENTIAL",
    "INDUSTRIAL",
    "ARCHITECTURE",
    "CONSTRUCTION",
    "INTERIORS",
    "CONSULTANCY",
  ]),
  location: z.string().max(150).optional(),
  plotAreaSqFt: z.coerce.number().nonnegative().optional(),
  estimatedBudget: z.coerce.number().nonnegative().optional(),
  requirements: z.string().min(10).max(3000),
  source: z.string().max(50).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`enquiry:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please complete all required fields.", issues: parsed.error.issues }, { status: 400 });
    }

    const refCode = `ENQ-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const enquiry = await prisma.enquiry.create({
      data: {
        referenceCode: refCode,
        contactName: parsed.data.contactName.trim(),
        contactEmail: parsed.data.contactEmail.toLowerCase().trim(),
        contactPhone: parsed.data.contactPhone.trim(),
        companyName: parsed.data.companyName?.trim() || null,
        category: parsed.data.category,
        location: parsed.data.location?.trim() || null,
        plotAreaSqFt: parsed.data.plotAreaSqFt || null,
        estimatedBudget: parsed.data.estimatedBudget || null,
        requirements: parsed.data.requirements.trim(),
        source: parsed.data.source || "WEBSITE",
        status: "NEW",
      },
    });

    // Trigger automated CRM notification for Founder role users
    const founderUsers = await prisma.user.findMany({
      where: { userRoles: { some: { role: { code: "FOUNDER" } } } },
      select: { id: true },
    });
    for (const f of founderUsers) {
      await prisma.notification.create({
        data: {
          userId: f.id,
          title: `New ${parsed.data.category} Enquiry (${refCode})`,
          message: `${parsed.data.contactName} submitted an enquiry from ${parsed.data.location || "unspecified location"}.`,
          link: "/portal/founder",
        },
      });
    }

    await writeAuditLog({
      action: "PUBLIC_ENQUIRY_CREATED",
      entityType: "Enquiry",
      entityId: enquiry.id,
      details: { referenceCode: refCode, category: parsed.data.category },
      ipAddress: ip,
    });

    return NextResponse.json({ enquiry: { id: enquiry.id, referenceCode: enquiry.referenceCode } }, { status: 201 });
  } catch (err) {
    console.error("Enquiry submit error:", err);
    return NextResponse.json({ error: "Failed to submit enquiry." }, { status: 500 });
  }
}
