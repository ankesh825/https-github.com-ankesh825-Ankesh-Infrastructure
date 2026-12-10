import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { prisma } from "@/lib/prisma";
import { COMPANY_DEFAULTS } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact Project Desk | Ankesh Infrastructure",
  description:
    "Reach the Ankesh Infrastructure Project Desk for turnkey petrol pump, commercial plaza, or industrial engineering consultations.",
  path: "/contact",
});

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const rows = await prisma.systemSetting.findMany();
  const s = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const contactPhone =
    s.contact_phone && !s.contact_phone.includes("Configure")
      ? s.contact_phone
      : "Scheduled via Consultation Desk";
  const headquarters =
    s.headquarters && !s.headquarters.includes("Configure")
      ? s.headquarters
      : "Pan-India Turnkey Operations";

  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Contact Ankesh Infrastructure</h1>
          <p className="mt-2 text-sm text-slate-300">
            Reach our centralized Project Desk for Petrol Pump, Commercial, Residential, or Industrial infrastructure consultations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="card space-y-3">
            <h2 className="font-display text-lg font-bold">Corporate Desk</h2>
            <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
              <Mail className="mt-0.5 h-4 w-4 text-gold-500" />
              <span>{s.contact_email || COMPANY_DEFAULTS.email}</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
              <Phone className="mt-0.5 h-4 w-4 text-gold-500" />
              <span>{contactPhone}</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 text-gold-500" />
              <span>{headquarters}</span>
            </div>
          </div>
        </div>
        <div className="lg:col-span-2">
          <EnquiryForm source="CONTACT_PAGE" title="Send a Direct Message to Project Desk" />
        </div>
      </section>
    </PublicShell>
  );
}
