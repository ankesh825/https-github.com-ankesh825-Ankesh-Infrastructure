import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ReadinessChecklistMagnet } from "@/components/forms/ReadinessChecklistMagnet";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Petrol Pump Planning Guides & Insights | Ankesh Infra",
  description:
    "Investor guides covering petrol pump cost breakdown, plot size rules, PESO/Fire NOC roadmaps, and EV charger integration.",
  path: "/insights",
});

const INVESTOR_GUIDES = [
  {
    tag: "Cost & BOQ Guide",
    title: "Petrol Pump Construction Cost Structure & BOQ Breakdown",
    summary:
      "Detailed walkthrough of site grading, M40/M50 forecourt paving, PEB canopy steel, sales building, MEP, and underground tank vault cost drivers.",
    href: "/guides/petrol-pump-cost-breakdown",
  },
  {
    tag: "Land & Frontage Guide",
    title: "Plot Size, Highway Frontage & Layout Planning Requirements",
    summary:
      "Compare 2-Bay Urban, 4-Bay Arterial, and 6-Bay National Highway + EV plaza footprints, turning radii, and OMC/NHAI setback considerations.",
    href: "/guides/petrol-pump-plot-size-requirements",
  },
  {
    tag: "Statutory Roadmap",
    title: "PESO, Fire NOC & District Magistrate Approval Sequence",
    summary:
      "Step-by-step sequence from Dealership LOI and CLU land conversion through PESO prior approval, highway NOC, and Form-XIV commissioning.",
    href: "/guides/peso-fire-noc-approval-process",
  },
  {
    tag: "Future-Proofing",
    title: "EV Fast-Charging & Convenience Store Integration",
    summary:
      "How to position non-hazardous EV charging bays, transformer feeder conduits, rooftop canopy solar, and retail storefronts in a single build.",
    href: "/guides/ev-charging-cstore-integration",
  },
];

const BRIEFINGS = [
  {
    tag: "Petrol Pump Development",
    title: "Separating Conceptual 3D Massing from PESO & Statutory Engineering",
    summary:
      "Why early 3D architectural visualization accelerates landowner and OMC alignment, while licensed petroleum engineers must own hazardous-area layouts and tankage approvals.",
  },
  {
    tag: "Cost Governance",
    title: "Why Verified Rate Sources Belong in Every Client BOQ",
    summary:
      "Every BOQ line item should carry an explicit rate source, verification date, and estimator sign-off so commercial proposals remain transparent and defensible.",
  },
];

export default function InsightsPage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            <BookOpen className="h-3.5 w-3.5" /> Landowner &amp; Investor Knowledge Base
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            Petrol Pump Planning Guides &amp; Engineering Insights
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Practical cost, plot-sizing, statutory sequence, and EV-readiness guides from Ankesh Infrastructure.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <ReadinessChecklistMagnet />

        <div>
          <h2 className="font-display text-xl font-bold">Essential Investor Planning Guides</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {INVESTOR_GUIDES.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="card group flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-gold-500/60"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold-500">{g.tag}</span>
                  <h3 className="mt-2 font-display text-lg font-bold group-hover:text-gold-500">{g.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{g.summary}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-500">
                  Read Complete Guide <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold">Governance Notes</h2>
          <div className="grid gap-5">
            {BRIEFINGS.map((b) => (
              <article key={b.title} className="card">
                <span className="text-xs font-semibold uppercase tracking-wider text-gold-500">{b.tag}</span>
                <h3 className="mt-2 font-display text-lg font-bold">{b.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{b.summary}</p>
                <Link href="/quote" className="mt-4 inline-block text-xs font-semibold text-gold-500 hover:underline">
                  Discuss Your Project &rarr;
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
