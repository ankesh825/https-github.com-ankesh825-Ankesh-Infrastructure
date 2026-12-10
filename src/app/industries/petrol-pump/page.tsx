import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Box, Fuel, ArrowRight, ShieldAlert, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { PROJECT_LIFECYCLE_STAGES } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Turnkey Petrol Pump Development | Ankesh Infrastructure",
  description:
    "End-to-end petrol station planning: plot feasibility, 3D canopy studio, itemized BOQ, bank file checklists, and execution governance.",
  path: "/industries/petrol-pump",
});

export default function PetrolPumpIndustryPage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            <Fuel className="h-3.5 w-3.5" /> Flagship Specialization
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
            Turnkey Petrol Pump & Fuel Station Development
          </h1>
          <p className="mt-4 max-w-3xl text-base text-slate-300">
            From site feasibility and interactive 3D station concept visualization to BOQ cost control, bank loan documentation assistance, and construction milestone tracking.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/studio-3d" className="btn-gold">
              <Box className="h-4 w-4" /> Open 3D Petrol Pump Studio
            </Link>
            <Link href="/quote" className="btn-secondary">
              Start Petrol Pump Enquiry <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card space-y-3">
            <h2 className="font-display text-xl font-bold">Coordinated Petrol Outlet Scope</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {[
                "Site feasibility assessment & plot circulation analysis",
                "3D architectural station massing & canopy concept customization",
                "Civil driveway, sales building, and canopy BOQ preparation",
                "Bank loan documentation checklist & lender coordination",
                "Compliance & statutory submission tracking (PESO, Fire, NHAI/PWD)",
                "Authorized contractor work orders, site diaries & handover",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card space-y-3 border-amber-500/30 bg-amber-500/5">
            <div className="flex items-center gap-2 text-amber-500">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold">Regulatory & Engineering Boundary</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              All conceptual 3D models, canopy visualizations, and provisional BOQ estimates are preliminary planning tools only. Underground fuel storage tanks, hazardous-area electrical layouts, structural steel calculations, fire-fighting designs, and PESO/OMC statutory submissions must be prepared, verified, and signed off by appropriately qualified and licensed professionals under applicable petroleum regulations.
            </p>
          </div>
        </div>

        <div className="card">
          <h2 className="font-display text-xl font-bold mb-4">Complete 21-Stage Petrol Pump Lifecycle</h2>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {PROJECT_LIFECYCLE_STAGES.map((st) => (
              <div key={st.stageNumber} className="rounded-lg border border-slate-200 p-2.5 dark:border-charcoal-800">
                <div className="text-[10px] font-bold text-gold-500">STAGE {st.stageNumber}</div>
                <div className="text-xs font-semibold mt-0.5">{st.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{st.deptCode}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
