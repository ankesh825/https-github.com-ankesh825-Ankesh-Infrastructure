import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Box,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Fuel,
  Landmark,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { HeroStationPreview } from "@/components/studio3d/HeroStationPreview";
import { HeroBackgroundVideo } from "@/components/home/CorporateBackgroundVideo";
import { InteractiveStationEstimator } from "@/components/home/InteractiveStationEstimator";
import { LifecyclePhaseExplorer } from "@/components/home/LifecyclePhaseExplorer";
import { EnterpriseFaqSection } from "@/components/home/EnterpriseFaqSection";
import { ArchitecturalVisual } from "@/components/visuals/ArchitecturalVisual";

const COMPARISON_ROWS = [
  {
    aspect: "Pre-Construction Visualization",
    traditional: "Flat 2D drawings you struggle to visualize until steel goes up.",
    ankesh: "Interactive 3D Petrol Pump Studio with day/night lighting, underground tank cutaway & GLB export.",
  },
  {
    aspect: "Budget & Cost Control",
    traditional: "Opaque lump-sum quotes followed by surprise site variations.",
    ankesh: "Itemized BOQ breakdown with rate-source attribution, contingency clarity & live approval trail.",
  },
  {
    aspect: "Approvals & Bank Coordination",
    traditional: "Scattered consultants handling PESO, Fire NOC, NHAI & loan files independently.",
    ankesh: "Unified 21-stage governance checklist linking bank loan files, statutory tracking & engineering sign-off.",
  },
  {
    aspect: "Site Progress Transparency",
    traditional: "Occasional WhatsApp photos with unclear contractor accountability.",
    ankesh: "Isolated Customer Portal showing daily site logs, RFQs, quality checklists & milestone invoices.",
  },
];

const CUSTOMER_JOURNEY = [
  {
    step: "01",
    title: "Site & Plot Feasibility",
    desc: "Share your highway frontage, plot dimensions, and dealership LOI requirements via our Estimator or Quote workflow.",
  },
  {
    step: "02",
    title: "3D Concept & BOQ Scope",
    desc: "Compare 6 architectural formats in WebGL, inspect underground tankage cutaway, and review itemized civil + canopy estimates.",
  },
  {
    step: "03",
    title: "Bank & Statutory Readiness",
    desc: "Organize structured bank loan schedules, environmental checklists, and licensed professional filing workflows in one place.",
  },
  {
    step: "04",
    title: "Turnkey Execution & Handover",
    desc: "Track PEB canopy erection, civil bays, MEP installation, and final testing through our 21-stage transparent portal.",
  },
];

const CAPABILITIES = [
  {
    title: "Petrol Pump Turnkey Projects",
    desc: "Flagship end-to-end coordination from site feasibility and 3D station concept visualization to BOQ, bank documentation, and construction tracking.",
    href: "/industries/petrol-pump",
    icon: Fuel,
    highlight: true,
  },
  {
    title: "3D Petrol Pump Design Studio",
    desc: "Interactive WebGL configurator with 6 architectural concepts, exploded structural layers, underground tank cutaway, day/night lighting, and GLB export.",
    href: "/studio-3d",
    icon: Box,
    highlight: true,
  },
  {
    title: "Architecture & Engineering Coordination",
    desc: "2D conceptual plans, 3D architectural elevations, MEP layout coordination, and strict review workflows separating concept models from verified drawings.",
    href: "/architecture",
    icon: Compass,
  },
  {
    title: "Construction Site Management",
    desc: "Daily site progress diaries, contractor work order coordination, quality checklists, safety observations, and handover documentation.",
    href: "/construction",
    icon: Building2,
  },
  {
    title: "BOQ, Estimation & Cost Control",
    desc: "Structured Bill of Quantities with transparent rate-source attribution, overheads, contingency, tax calculations, and printable quotation sheets.",
    href: "/project-management",
    icon: ClipboardCheck,
  },
  {
    title: "Finance & Bank Documentation Assistance",
    desc: "Organized loan documentation checklists, project cost schedules, and bank meeting coordination without unverified eligibility promises.",
    href: "/finance-assistance",
    icon: Landmark,
  },
];

export default function HomePage() {
  return (
    <PublicShell>
      {/* Executive Hero with Corporate Background Film + Live 3D Petrol Station Preview */}
      <section className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-24">
        <HeroBackgroundVideo />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,162,74,0.18),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-400">
                <Sparkles className="h-3.5 w-3.5" /> Turnkey Fuel Stations • Commercial Plazas • PEB Landmarks
              </span>
              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:leading-[1.12]">
                We Turn Land Into Engineered, Bank-Ready{" "}
                <span className="text-gold-400">Fuel Stations & Landmarks.</span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-300">
                Design your petrol pump in real-time 3D, check underground tankage &amp; EV readiness on your exact plot area, and govern every PESO milestone, BOQ rupee, and site diary from one transparent client portal.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/studio-3d" className="btn-gold">
                  <Box className="h-4 w-4" /> Launch 3D Petrol Pump Studio
                </Link>
                <a href="#station-estimator" className="btn-secondary">
                  Plan Your Plot <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/quote"
                  className="inline-flex items-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-gold-500/50"
                >
                  <ShieldCheck className="h-4 w-4 text-gold-400" /> Request Turnkey Quote
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Real-Time 3D Cutaway
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Itemized BOQ Transparency
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Licensed Engineer Governance
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroStationPreview />
            </div>
          </div>

          {/* Customer-First Operating Pillars */}
          <div className="mt-14 grid gap-6 border-t border-navy-800 pt-8 sm:grid-cols-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">Turnkey Site-to-Handover</div>
              <div className="mt-1.5 text-sm text-slate-300">
                Single management partner coordinating plot feasibility, 3D concept design, BOQ costing, contractor execution, and handover.
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">Itemized Cost &amp; Bank Clarity</div>
              <div className="mt-1.5 text-sm text-slate-300">
                Structured BOQs with rate-source attribution, contingency tracking, and organized loan documentation checklists.
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">Licensed Professional Sign-Off</div>
              <div className="mt-1.5 text-sm text-slate-300">
                Conceptual models and planning calculators remain strictly separated from licensed PESO, structural, and statutory approvals.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Planning & Execution Benchmarks */}
      <section className="border-b border-slate-200 bg-white py-10 dark:border-charcoal-800 dark:bg-charcoal-950">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="border-l-2 border-gold-500 pl-4">
            <div className="font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">8.5k–40k+</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Sq.Ft Plot Formats Modeled (2 to 6 Bays)</div>
          </div>
          <div className="border-l-2 border-gold-500 pl-4">
            <div className="font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">4 Phases</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Feasibility to 3D, Bank File &amp; Handover</div>
          </div>
          <div className="border-l-2 border-gold-500 pl-4">
            <div className="font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">Itemized BOQ</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Rate-Source Attributed Cost Schedules</div>
          </div>
          <div className="border-l-2 border-gold-500 pl-4">
            <div className="font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">PESO &amp; OMC</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Licensed Engineering Gate Governance</div>
          </div>
        </div>
      </section>

      {/* Interactive Plot & Station Estimator (High-Conversion Utility) */}
      <section id="station-estimator" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <InteractiveStationEstimator />
      </section>

      {/* Architectural Sector Showcase */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
              Infrastructure Verticals
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Specialized Execution Across Key Sectors
            </h2>
          </div>
          <Link href="/services" className="text-xs font-semibold text-gold-500 hover:underline">
            Explore All Services →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <Link href="/industries/petrol-pump" className="card group overflow-hidden p-0 hover:border-gold-500/60 transition">
            <div className="h-48 overflow-hidden bg-navy-950">
              <ArchitecturalVisual variant="station" className="transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gold-500">Flagship Sector</span>
              <h3 className="mt-1 font-display text-lg font-bold group-hover:text-gold-500">
                Petrol Pump & EV Fuel Stations
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Conceptual 3D station massing, BOQ estimation, loan documentation checklists, and PESO-coordinated execution tracking.
              </p>
            </div>
          </Link>

          <Link href="/industries/commercial" className="card group overflow-hidden p-0 hover:border-gold-500/60 transition">
            <div className="h-48 overflow-hidden bg-navy-950">
              <ArchitecturalVisual variant="hq" className="transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gold-500">Commercial & Corporate</span>
              <h3 className="mt-1 font-display text-lg font-bold group-hover:text-gold-500">
                Commercial Plazas & Office Towers
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Turnkey architectural coordination, curtain-wall & MEP planning, milestone billing, and quality inspection governance.
              </p>
            </div>
          </Link>

          <Link href="/industries/industrial" className="card group overflow-hidden p-0 hover:border-gold-500/60 transition">
            <div className="h-48 overflow-hidden bg-navy-950">
              <ArchitecturalVisual variant="construction" className="transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gold-500">Industrial & PEB</span>
              <h3 className="mt-1 font-display text-lg font-bold group-hover:text-gold-500">
                PEB Warehouses & Industrial Sheds
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Structural steel procurement, contractor RFQ bidding, warehouse stock registers, and daily site progress tracking.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Petrol Pump Internal Engineering & Cross-Sectional Drawing Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="card overflow-hidden border-gold-500/30 bg-navy-950 p-6 text-white sm:p-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded bg-gold-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-400">
                <Compass className="h-3.5 w-3.5" /> Station Internal Anatomy
              </span>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Conceptual Internal Engineering & Underground Architecture
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Inspect every layer of a modern fuel outlet before ground-breaking—from cantilevered PEB canopy trusses and dispenser sumps to conceptual underground tank vaults, vent risers, and C-Store MEP routing.
              </p>
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Conceptual architectural schematic only. Hazardous-area petroleum piping, tankage, and PESO filings require licensed professional certification.
                </span>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/studio-3d" className="btn-gold">
                  Inspect in 3D Cutaway <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/portal/drawings" className="btn-secondary">
                  Open 2D CAD Viewer
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <svg viewBox="0 0 760 360" className="w-full rounded-xl border border-navy-800 bg-[#050b1c]">
                <defs>
                  <pattern id="homeBlueprintGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" />
                  </pattern>
                </defs>
                <rect width="760" height="360" fill="url(#homeBlueprintGrid)" />
                {/* Ground Line */}
                <line x1="20" y1="220" x2="740" y2="220" stroke="#94a3b8" strokeWidth="2" />
                <text x="32" y="212" fill="#94a3b8" fontSize="10" fontFamily="monospace">FORECOURT GRADE LEVEL (GL 0.0m)</text>

                {/* Canopy Roof & Steel Columns */}
                <rect x="110" y="65" width="330" height="24" rx="2" fill="#0A1128" stroke="#C8A24A" strokeWidth="2" />
                <rect x="110" y="83" width="330" height="6" fill="#C8A24A" />
                <text x="122" y="81" fill="#f8fafc" fontSize="10" fontFamily="monospace">PEB CANTILEVERED CANOPY (CLEAR 5.5m)</text>
                <rect x="165" y="89" width="14" height="131" fill="#cbd5e1" />
                <rect x="370" y="89" width="14" height="131" fill="#cbd5e1" />

                {/* Fuel Dispensers & Islands */}
                <rect x="210" y="206" width="44" height="14" fill="#eab308" />
                <rect x="220" y="168" width="24" height="38" fill="#f8fafc" stroke="#0f172a" />
                <rect x="295" y="206" width="44" height="14" fill="#eab308" />
                <rect x="305" y="168" width="24" height="38" fill="#f8fafc" stroke="#0f172a" />
                <text x="215" y="158" fill="#fde047" fontSize="9" fontFamily="monospace">DISPENSERS & SUMPS</text>

                {/* Retail & Office Building Cutaway */}
                <rect x="480" y="122" width="220" height="98" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2" />
                <line x1="600" y1="122" x2="600" y2="220" stroke="#e2e8f0" strokeWidth="1.5" />
                <text x="492" y="144" fill="#38bdf8" fontSize="10" fontFamily="monospace">RETAIL C-STORE</text>
                <text x="610" y="144" fill="#C8A24A" fontSize="10" fontFamily="monospace">OFFICE</text>
                <rect x="500" y="175" width="75" height="45" fill="#0f172a" stroke="#38bdf8" />
                <rect x="618" y="185" width="60" height="35" fill="#0f172a" stroke="#C8A24A" />

                {/* Underground Tank Vault & Piping (Below Grade) */}
                <rect x="85" y="242" width="270" height="86" fill="#7f1d1d" fillOpacity="0.25" stroke="#ef4444" strokeDasharray="5 3" />
                <ellipse cx="155" cy="288" rx="48" ry="22" fill="#f59e0b" fillOpacity="0.7" stroke="#fef3c7" />
                <ellipse cx="275" cy="288" rx="48" ry="22" fill="#38bdf8" fillOpacity="0.7" stroke="#e0f2fe" />
                <text x="95" y="258" fill="#fca5a5" fontSize="9" fontFamily="monospace">CONCEPTUAL UG TANK FARM & SUPPLY PIPING</text>
                {/* Supply Piping to Dispensers */}
                <polyline points="155,266 155,232 232,232 232,220" fill="none" stroke="#f59e0b" strokeWidth="2" />
                <polyline points="275,266 275,236 317,236 317,220" fill="none" stroke="#38bdf8" strokeWidth="2" />
                {/* Vent Pipe */}
                <polyline points="107,288 60,288 60,90" fill="none" stroke="#e2e8f0" strokeWidth="2" />
                <text x="26" y="84" fill="#fca5a5" fontSize="9" fontFamily="monospace">VENT RISER</text>

                <text x="380" y="348" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                  ANKESH INFRASTRUCTURE — CONCEPTUAL CROSS-SECTIONAL SCHEMATIC (NOT FOR CONSTRUCTION)
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Turnkey Capabilities & Integrated ERP Modules
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Designed as a single operational backbone for customers, vendors, project managers, engineers, and the Founder.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.title}
                href={cap.href}
                className={`card group flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-gold-500/60 ${
                  cap.highlight ? "ring-1 ring-gold-500/30" : ""
                }`}
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold group-hover:text-gold-500">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {cap.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600 dark:text-gold-400">
                  Explore Module <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive 21-Stage Project Lifecycle */}
      <section className="border-y border-slate-200 bg-slate-100/70 py-16 dark:border-charcoal-800 dark:bg-navy-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LifecyclePhaseExplorer />
        </div>
      </section>

      {/* Why Choose Ankesh Infrastructure + 4-Step Customer Journey */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
              Why Investors &amp; Landowners Switch
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Fragmented Contractors vs. Ankesh Turnkey System
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Eliminate disconnected architects, unverified estimates, and blind site execution with one unified engineering platform.
            </p>

            <div className="mt-6 space-y-3">
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.aspect}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-gold-400">
                    {row.aspect}
                  </div>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-2 rounded-lg bg-rose-50/80 p-2.5 text-xs text-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <span>{row.traditional}</span>
                    </div>
                    <div className="flex items-start gap-2 rounded-lg bg-emerald-50/80 p-2.5 text-xs text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{row.ankesh}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card h-full border-gold-500/30 bg-navy-950 p-6 text-white sm:p-7">
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-400">
                Clear Client Roadmap
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold">
                From Vacant Plot to Operational Asset in 4 Guided Phases
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Every stage links directly into your dedicated Client Portal and our 21-stage internal governance engine.
              </p>

              <div className="mt-6 space-y-4">
                {CUSTOMER_JOURNEY.map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-3.5 rounded-xl border border-navy-800 bg-navy-900/70 p-3.5"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold-500/20 font-display text-xs font-bold text-gold-400">
                      {item.step}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{item.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/quote" className="btn-gold w-full justify-center">
                  Start Your Project Scope <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portals & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card">
            <Users className="h-6 w-6 text-gold-500" />
            <h3 className="mt-3 font-display text-lg font-bold">Customer Experience Portal</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Track your project stages, inspect conceptual 3D revisions, review BOQ estimates, and view invoices in an isolated client workspace.
            </p>
            <Link href="/register" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-500">
              Create Client Account <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="card">
            <Building2 className="h-6 w-6 text-gold-500" />
            <h3 className="mt-3 font-display text-lg font-bold">Vendor & Contractor Onboarding</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Register as a steel fabricator, civil contractor, MEP partner, or material supplier. Verification is reviewed directly by management.
            </p>
            <Link href="/vendor-registration" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-500">
              Register Business <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="card border-gold-500/40 bg-navy-900 text-white">
            <ShieldCheck className="h-6 w-6 text-gold-400" />
            <h3 className="mt-3 font-display text-lg font-bold">Founder Command Center</h3>
            <p className="mt-2 text-sm text-slate-300">
              Centralized executive authority across departments, CRM leads, project lifecycles, BOQ rates, compliance tracking, and AI web research.
            </p>
            <Link href="/login" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-400">
              Authorized Login <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Investor Planning Guides (SEO & Landowner Education) */}
      <section className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
              Investor Planning Guides
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
              Cost, Plot Size &amp; Approval Guides
            </h2>
          </div>
          <Link href="/insights" className="text-xs font-semibold text-gold-500 hover:underline">
            Read All Guides &rarr;
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              tag: "Budget & BOQ",
              title: "Petrol Pump Construction Cost Structure",
              href: "/guides/petrol-pump-cost-breakdown",
            },
            {
              tag: "Land Planning",
              title: "Plot Size & Highway Frontage Requirements",
              href: "/guides/petrol-pump-plot-size-requirements",
            },
            {
              tag: "Approvals",
              title: "PESO, Fire NOC & Statutory Roadmap",
              href: "/guides/peso-fire-noc-approval-process",
            },
            {
              tag: "EV & Retail",
              title: "EV Chargers & C-Store Integration",
              href: "/guides/ev-charging-cstore-integration",
            },
          ].map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="card group flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-gold-500/60"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                  {g.tag}
                </span>
                <h3 className="mt-2 font-display text-base font-bold group-hover:text-gold-500">
                  {g.title}
                </h3>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-500">
                Open Guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Investor & Governance FAQ + Readiness Desk */}
      <EnterpriseFaqSection />
    </PublicShell>
  );
}
