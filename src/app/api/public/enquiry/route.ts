import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";
import { captureException, readSafeJson } from "@/lib/security";
import { sendLeadEmails } from "@/lib/notifications-email";

const enquirySchema = z.object({
  contactName: z.string().min(2).max(100),
  contactEmail: z.string().email().max(160),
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
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(120).optional(),
  landingPage: z.string().max(250).optional(),
  referrer: z.string().max(300).optional(),
  consentGiven: z.boolean().default(true),
  _hp: z.string().max(200).optional(),
  turnstileToken: z.string().max(2048).optional(),
});

async function verifyTurnstileIfConfigured(token?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`enquiry:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await readSafeJson(req);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    // Reject automated bot submissions silently filling hidden honeypot
    if (parsed.data._hp && parsed.data._hp.trim().length > 0) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    if (!parsed.data.consentGiven) {
      return NextResponse.json(
        { error: "Please confirm communication consent before submitting." },
        { status: 400 }
      );
    }

    const turnstileOk = await verifyTurnstileIfConfigured(parsed.data.turnstileToken);
    if (!turnstileOk) {
      return NextResponse.json(
        { error: "Verification check failed. Please retry submitting the form." },
        { status: 400 }
      );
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
        utmSource: parsed.data.utmSource?.trim() || null,
        utmMedium: parsed.data.utmMedium?.trim() || null,
        utmCampaign: parsed.data.utmCampaign?.trim() || null,
        landingPage: parsed.data.landingPage?.trim() || null,
        referrer: parsed.data.referrer?.trim() || null,
        consentGiven: true,
        status: "NEW",
      },
    });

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

    const emailResult = await sendLeadEmails({
      referenceCode: refCode,
      contactName: enquiry.contactName,
      contactEmail: enquiry.contactEmail,
      contactPhone: enquiry.contactPhone,
      category: enquiry.category,
      location: enquiry.location,
      plotAreaSqFt: enquiry.plotAreaSqFt,
      requirements: enquiry.requirements,
    });

    await writeAuditLog({
      action: "PUBLIC_ENQUIRY_CREATED",
      entityType: "Enquiry",
      entityId: enquiry.id,
      details: {
        referenceCode: refCode,
        category: parsed.data.category,
        utmSource: parsed.data.utmSource || null,
        emailSent: emailResult.sent,
      },
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        enquiry: {
          id: enquiry.id,
          referenceCode: enquiry.referenceCode,
          status: enquiry.status,
          emailSent: emailResult.sent,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    captureException(err, { route: "/api/public/enquiry" });
    return NextResponse.json({ error: "Could not submit enquiry." }, { status: 500 });
  }
}
