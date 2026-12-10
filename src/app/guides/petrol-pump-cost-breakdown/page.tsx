import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Box, Calculator, CheckCircle2, ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

import { buildMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Petrol Pump Construction Cost Guide | Ankesh Infra",
  description:
    "Cost breakdown for petrol pump builds: site grading, M40 paving, PEB canopy, C-store, MEP, EV readiness, and UG tank civil work.",
  path: "/guides/petrol-pump-cost-breakdown",
  type: "article",
});

const COST_HEADS = [
  {
    head: "1. Site Grading, Compound Wall & Retaining Civil Works",
    details: "Soil testing, plot filling/compaction, storm drainage trenches, boundary fencing, and heavy-load approach culvert.",
    driver: "Plot elevation & soil bearing capacity",
  },
  {
    head: "2. Forecourt Rigid / Block Paving & Dispenser Islands",
    details: "M40/M50 interlocking pavers or concrete slab rated for tanker axle loads, raised concrete dispenser islands, and crash bollards.",
    driver: "Highway traffic class & number of bays (2 / 4 / 6)",
  },
  {
    head: "3. Cantilevered PEB Canopy & Fascia Illumination",
    details: "Structural steel columns, space-frame/PEB trusses, aluminum composite cladding, LED fascia branding, and false ceiling.",
    driver: "Canopy span (1,900 – 4,500+ Sq.Ft) & wind zone",
  },
  {
    head: "4. Sales Building, C-Store & Amenity Block",
    details: "Dealer cabin, automated room, cashier glazing, customer washrooms, drinking water kiosk, and retail convenience fit-out.",
    driver: "Built-up footprint (900 – 3,600 Sq.Ft)",
  },
  {
    head: "5. Electrical, Earthing, Fire Safety & Solar / EV Prep",
    details: "Hazardous-area Zone-1/2 flameproof cabling, earthing pits, lightning arrestor, DG/UPS pad, fire extinguishers, and EV feeder conduits.",
    driver: "Sanctioned kW load & EV charger bays",
  },
  {
    head: "6. Underground Tank Pit, Piping & Statutory Coordination",
    details: "Tank masonry vault / sand bedding, vent risers, decantation pit, oil-water separator, and licensed PESO/Fire engineering filings.",
    driver: "OMC tank specification & groundwater table",
  },
];

export default function CostBreakdownGuidePage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: "Petrol Pump Construction Cost Structure & BOQ Breakdown",
              author: { "@type": "Person", name: "Ankesh Diwakar" },
              dateModified: "2026-12-08",
              mainEntityOfPage: `${SITE_URL}/guides/petrol-pump-cost-breakdown`,
            }),
          }}
        />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link href="/insights" className="text-xs font-semibold text-gold-400 hover:underline">
            &larr; Back to Guides &amp; Insights
          </Link>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            Petrol Pump Construction Cost Structure &amp; BOQ Breakdown
          </h1>
          <p className="mt-2 text-xs text-gold-300">
            Reviewed by Ankesh Diwakar &bull; Last updated Dec 2026 &bull; Verify applicable PWD/OMC specifications with official sources
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Before committing capital to land development or a bank loan file, investors need clarity on every physical cost head rather than vague thumb-rule estimates.
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Costs vary significantly by state PWD steel/cement rates, plot filling depth, OMC equipment scope (dispensers/tanks supplied by OMC vs dealer), and highway deceleration-lane requirements. We prepare itemized, rate-attributed BOQs only after evaluating your site details.
          </span>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold">Core Turnkey BOQ Cost Heads</h2>
          <div className="grid gap-4">
            {COST_HEADS.map((item) => (
              <div key={item.head} className="card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">{item.head}</h3>
                  <span className="rounded-full bg-gold-500/15 px-3 py-0.5 text-[11px] font-semibold text-gold-600 dark:text-gold-400">
                    Driver: {item.driver}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.details}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card border-gold-500/35 bg-navy-950 p-6 text-white">
          <h2 className="font-display text-xl font-bold">How Our BOQ Desk Protects Your Budget</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Separate civil/PEB BOQ schedules with documented rate sources, overheads, contingency, and GST clarity.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Bank-ready cost schedules aligned with project milestones for smooth term-loan appraisal coordination.</span>
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/#station-estimator" className="btn-gold text-xs">
              <Calculator className="h-4 w-4" /> Estimate Plot Footprint
            </Link>
            <Link href="/quote?category=PETROL_PUMP" className="btn-secondary text-xs">
              Request Itemized BOQ Quote <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/studio-3d" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:underline px-2 py-2">
              <Box className="h-4 w-4" /> Open 3D Studio
            </Link>
          </div>
        </div>
      </article>
    </PublicShell>
  );
}
