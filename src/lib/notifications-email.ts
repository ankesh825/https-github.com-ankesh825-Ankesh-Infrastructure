import { captureException, logStructured } from "./security";

interface LeadEmailPayload {
  referenceCode: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  category: string;
  location?: string | null;
  plotAreaSqFt?: number | null;
  requirements: string;
}

/** Sends real transactional notifications via Resend when RESEND_API_KEY & recipient env vars exist. */
export async function sendLeadEmails(lead: LeadEmailPayload): Promise<{ sent: boolean; provider: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const founderEmail = process.env.FOUNDER_NOTIFY_EMAIL?.trim();
  const fromEmail = process.env.MAIL_FROM?.trim() || "Ankesh Infrastructure <onboarding@resend.dev>";

  if (!apiKey) {
    return { sent: false, provider: "none" };
  }

  try {
    if (founderEmail) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [founderEmail],
          subject: `[New Lead ${lead.referenceCode}] ${lead.category} — ${lead.contactName}`,
          text: [
            `Reference: ${lead.referenceCode}`,
            `Contact: ${lead.contactName} (${lead.contactPhone} | ${lead.contactEmail})`,
            `Category: ${lead.category}`,
            `Location: ${lead.location || "Not specified"}`,
            `Plot Area: ${lead.plotAreaSqFt ? `${lead.plotAreaSqFt} Sq.Ft` : "Not specified"}`,
            "",
            "Requirements:",
            lead.requirements,
          ].join("\n"),
        }),
      });
    }

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [lead.contactEmail],
        subject: `Consultation Request Received (${lead.referenceCode}) — Ankesh Infrastructure`,
        text: [
          `Hello ${lead.contactName},`,
          "",
          `Thank you for submitting your ${lead.category.replace(/_/g, " ")} project request to Ankesh Infrastructure.`,
          `Your CRM Reference Code is ${lead.referenceCode}.`,
          "",
          "Our Project Desk will review your plot/scope parameters and follow up shortly.",
          "",
          "Note: All preliminary layouts and initial estimates remain conceptual until site survey and qualified licensed verification.",
        ].join("\n"),
      }),
    });

    logStructured("info", "LEAD_EMAIL_SENT", { referenceCode: lead.referenceCode });
    return { sent: true, provider: "resend" };
  } catch (err) {
    captureException(err, { action: "sendLeadEmails", referenceCode: lead.referenceCode });
    return { sent: false, provider: "resend_failed" };
  }
}

