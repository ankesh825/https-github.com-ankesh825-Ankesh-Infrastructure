import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, Ruler, ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

import { buildMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Petrol Pump Plot Size & Frontage Guide | Ankesh Infra",
  description:
    "Typical plot dimensions, highway frontage vs depth norms, turning circulation, and urban vs NH fuel outlet layouts.",
  path: "/guides/petrol-pump-plot-size-requirements",
  type: "article",
});

const TYPOLOGIES = [
  {
    name: "Urban / Municipal B-Class Outlet (2-Bay)",
    typicalArea: "8,500 – 12,500 Sq.Ft (approx. 25m–30m Frontage)",
    notes: "Compact single-island layout engineered for tight municipal plots, requiring careful tanker unloading sweep verification.",
  },
  {
    name: "State Highway / City Arterial (4-Bay)",
    typicalArea: "14,000 – 20,000 Sq.Ft (approx. 35m Frontage × 35m–45m Depth)",
    notes: "Balanced 2-island forecourt, spacious canopy clearance (5.5m), convenience office, solar roof, and optional EV charger bay.",
  },
  {
    name: "National Highway & Multi-Fuel Plaza (6-Bay + EV)",
    typicalArea: "20,000 – 40,000+ Sq.Ft (approx. 45m+ Frontage × 45m+ Depth)",
    notes: "Full NHAI-aligned acceleration/deceleration buffer apron, 3 fueling islands, commercial C-store block, and heavy-vehicle parking.",
  },
];

export default function PlotSizeGuidePage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: "Plot Size, Highway Frontage & Layout Planning Requirements",
              author: { "@type": "Person", name: "Ankesh Diwakar" },
              dateModified: "2026-12-08",
              mainEntityOfPage: `${SITE_URL}/guides/petrol-pump-plot-size-requirements`,
            }),
          }}
        />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link href="/insights" className="text-xs font-semibold text-gold-400 hover:underline">
            &larr; Back to Guides &amp; Insights
          </Link>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            Plot Size, Highway Frontage &amp; Layout Planning Requirements
          </h1>
          <p className="mt-2 text-xs text-gold-300">
            Reviewed by Ankesh Diwakar &bull; Last updated Dec 2026 &bull; Verify IRC-12, NHAI, and OMC LOI norms with official sources
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Selecting land with the right frontage-to-depth ratio prevents expensive redesigns during OMC technical inspection and highway access NOCs.
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4">
          {TYPOLOGIES.map((t) => (
            <div key={t.name} className="card">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                <Ruler className="h-4 w-4" /> Reference Land Format
              </div>
              <h2 className="mt-1.5 font-display text-lg font-bold">{t.name}</h2>
              <div className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Typical Footprint: {t.typicalArea}
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t.notes}</p>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Exact minimum plot dimensions, service road setbacks, median-cut distances, and overhead HT line clearances are governed by your specific Oil Marketing Company (IOCL, BPCL, HPCL, Nayara, Jio-bp, etc.) LOI and NHAI / PWD / IRC-12 guidelines.
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/#station-estimator" className="btn-gold">
            <Calculator className="h-4 w-4" /> Test Your Plot Size Now
          </Link>
          <Link href="/quote?category=PETROL_PUMP" className="btn-secondary">
            Submit Plot Coordinates for Feasibility <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </PublicShell>
  );
}
