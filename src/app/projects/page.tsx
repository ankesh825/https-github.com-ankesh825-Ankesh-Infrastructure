import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Box, Building2, Compass, Fuel, Layers } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Reference Station Formats & Typologies | Ankesh Infra",
  description:
    "Compare Highway 6-Bay EV hubs, Urban 4-Bay fuel stations, Commercial Plazas, and PEB Warehouse layouts.",
  path: "/projects",
});

const ARCHITECTURAL_TYPOLOGIES = [
  {
    code: "TYPOLOGY • NH-6B",
    category: "PETROL_PUMP",
    title: "Highway 6-Bay Fuel Station & EV Hub",
    plotRange: "20,000 – 40,000+ Sq.Ft",
    desc: "Wide deceleration lane, 3 fueling islands (6 bays), cantilevered PEB canopy, C-Store + driver amenity block, and dedicated EV fast-charging zone.",
    deliverables: ["4,200 Sq.Ft Conceptual Canopy", "UG Tank Vault Planning", "21-Stage Turnkey Governance"],
    icon: Fuel,
  },
  {
    code: "TYPOLOGY • URB-4B",
    category: "PETROL_PUMP",
    title: "Urban 4-Bay Modern Retail Fuel Outlet",
    plotRange: "12,500 – 20,000 Sq.Ft",
    desc: "Compact 2-island urban circulation engineered for city corridors with glazed C-Store facade, solar canopy readiness, and rainwater harvesting.",
    deliverables: ["3,200 Sq.Ft Canopy Span", "Solar & Rainwater Sizing", "Itemized BOQ Estimation"],
    icon: Compass,
  },
  {
    code: "TYPOLOGY • COM-PZ",
    category: "COMMERCIAL",
    title: "Commercial Highway Plaza & Corporate Block",
    plotRange: "15,000 – 50,000 Sq.Ft",
    desc: "Multi-tenant retail podium paired with corporate office floors, MEP coordination, passenger circulation, and milestone-based financial governance.",
    deliverables: ["Curtain Wall & MEP Scope", "Milestone Cost Control", "Vendor RFQ & PO Workflow"],
    icon: Building2,
  },
  {
    code: "TYPOLOGY • IND-PEB",
    category: "INDUSTRIAL",
    title: "PEB Warehouse & Industrial Infrastructure",
    plotRange: "25,000 – 100,000+ Sq.Ft",
    desc: "Pre-engineered steel portal frames, heavy-duty industrial flooring, loading docks, fire-safety tracking, and daily site execution logs.",
    deliverables: ["Structural Steel RFQ Scope", "Site Diary & QHSE Logs", "Post-Handover Maintenance"],
    icon: Layers,
  },
];

export default function ProjectsPortfolioPage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            Reference Engineering Typologies
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            Turnkey Project Formats &amp; Reference Configurations
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-300">
            Explore standard infrastructure configurations modeled inside our 3D Studio and BOQ engine. Client-specific project dossiers remain strictly isolated inside authenticated portals.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {ARCHITECTURAL_TYPOLOGIES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.code} className="card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-gold-600 dark:text-gold-400">{item.code}</span>
                    <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-charcoal-700 dark:text-slate-300">
                      Plot: {item.plotRange}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="font-display text-lg font-bold">{item.title}</h2>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.desc}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.deliverables.map((d) => (
                      <span
                        key={d}
                        className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 dark:bg-navy-900 dark:text-slate-300"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs dark:border-charcoal-800">
                  <Link href={`/quote?category=${item.category}`} className="font-semibold text-navy-900 hover:text-gold-500 dark:text-slate-200">
                    Request Cost Scope <ArrowRight className="inline h-3.5 w-3.5" />
                  </Link>
                  <Link href="/studio-3d" className="inline-flex items-center gap-1 font-semibold text-gold-600 hover:underline dark:text-gold-400">
                    <Box className="h-3.5 w-3.5" /> Open 3D Studio
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
