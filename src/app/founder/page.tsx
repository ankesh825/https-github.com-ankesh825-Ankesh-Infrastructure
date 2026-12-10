import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, ArrowRight, Building2 } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { COMPANY_DEFAULTS } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Ankesh Diwakar | Founder & CEO | Ankesh Infrastructure",
  description:
    "Executive leadership profile of Ankesh Diwakar, Founder & CEO of Ankesh Infrastructure, overseeing 21-stage project governance.",
  path: "/founder",
});

export default function FounderPage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            Executive Leadership
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            {COMPANY_DEFAULTS.founderName}
          </h1>
          <p className="mt-2 text-lg text-gold-400">{COMPANY_DEFAULTS.founderTitle}</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300">
            As Founder & CEO of Ankesh Infrastructure, Ankesh Diwakar oversees company-wide strategy, contract governance, department leadership, vendor qualification, and client delivery through a centralized Founder Control Center.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2">
        <div className="card space-y-3">
          <Building2 className="h-6 w-6 text-gold-500" />
          <h2 className="font-display text-lg font-bold">Executive Authority Model</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            The Founder maintains direct oversight over project lifecycles, commercial contracts, financial controls, vendor approvals, and AI web research verification—ensuring every project adheres to documented budgets and milestones.
          </p>
        </div>
        <div className="card space-y-3">
          <ShieldCheck className="h-6 w-6 text-gold-500" />
          <h2 className="font-display text-lg font-bold">Technical & Regulatory Integrity</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            While the Founder directs business operations and contracts, regulated technical sign-offs, structural calculations, fire safety certifications, and petroleum layouts are strictly executed and verified by qualified licensed professionals.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <Link href="/portal/founder" className="btn-gold">
          Open Founder Control Center <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </PublicShell>
  );
}
