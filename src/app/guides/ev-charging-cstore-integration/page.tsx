import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Box, Zap } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

import { buildMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "EV Charging & C-Store Fuel Station Guide | Ankesh Infra",
  description:
    "Future-proof petrol outlets with non-hazardous zone EV chargers, rooftop canopy solar PV, rainwater harvesting, and retail plazas.",
  path: "/guides/ev-charging-cstore-integration",
  type: "article",
});

export default function EvCstoreGuidePage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: "EV Fast-Charging & Convenience Store Integration for Modern Outlets",
              author: { "@type": "Person", name: "Ankesh Diwakar" },
              dateModified: "2026-12-08",
              mainEntityOfPage: `${SITE_URL}/guides/ev-charging-cstore-integration`,
            }),
          }}
        />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link href="/insights" className="text-xs font-semibold text-gold-400 hover:underline">
            &larr; Back to Guides &amp; Insights
          </Link>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            EV Fast-Charging &amp; Convenience Store Integration for Modern Outlets
          </h1>
          <p className="mt-2 text-xs text-gold-300">
            Reviewed by Ankesh Diwakar &bull; Last updated Dec 2026 &bull; Verify CEA / electrical hazardous-zone separation with licensed engineers
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Designing safe zone separation, transformer feeder capacity, solar canopy offsets, and high-margin non-fuel retail before concrete is poured.
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-500">
              <Zap className="h-4 w-4" /> Hazardous-Distance Separation
            </div>
            <h2 className="font-display text-lg font-bold">EV Bay Placement &amp; Transformer Capacity</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              EV chargers must sit strictly outside petroleum hazardous Zone-1/Zone-2 radii from dispensers, tank fill points, and vent risers, with dedicated LT/HT transformer feeder conduits laid during initial civil trenching.
            </p>
          </div>
          <div className="card space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-gold-500">
              <Box className="h-4 w-4" /> Non-Fuel Retail &amp; Canopy Solar
            </div>
            <h2 className="font-display text-lg font-bold">C-Store Layout &amp; Rooftop Generation</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              PEB canopies naturally support lightweight solar PV arrays to offset daytime compressor, signage, and C-store HVAC loads while clean retail storefronts improve highway dwell-time monetization.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/studio-3d" className="btn-gold">
            <Box className="h-4 w-4" /> Toggle EV Zone Layer in 3D Studio
          </Link>
          <Link href="/#station-estimator" className="btn-secondary">
            Calculate Solar &amp; EV Feeder Allowance <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </PublicShell>
  );
}
