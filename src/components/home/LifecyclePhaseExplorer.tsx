"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, LayoutGrid } from "lucide-react";
import { PROJECT_LIFECYCLE_STAGES } from "@/lib/constants";

const PHASES = [
  {
    id: "phase-1",
    label: "Phase I",
    title: "Discovery & Site Qualification",
    range: "Stages 01 – 04",
    stageNumbers: [1, 2, 3, 4],
    summary:
      "Capture plot coordinates, highway category, dealership LOI scope, and landowner budget targets into a structured project record.",
    deliverables: [
      "Plot frontage & access road check",
      "Dealership format & bay capacity scoping",
      "Assigned PMO owner & consultation log",
    ],
  },
  {
    id: "phase-2",
    label: "Phase II",
    title: "3D Concept & Engineering Review",
    range: "Stages 05 – 09",
    stageNumbers: [5, 6, 7, 8, 9],
    summary:
      "Iterate 3D canopy massing, EV bays, C-Store footprints, and conceptual underground tank positioning with licensed engineer review gates.",
    deliverables: [
      "Interactive WebGL 3D concept & GLB export",
      "2D circulation & MEP coordination layouts",
      "Mandatory licensed engineer verification separation",
    ],
  },
  {
    id: "phase-3",
    label: "Phase III",
    title: "BOQ, Bank File & Statutory",
    range: "Stages 10 – 15",
    stageNumbers: [10, 11, 12, 13, 14, 15],
    summary:
      "Prepare itemized cost schedules with transparent rate sources, organize bank loan documentation, and track statutory submissions.",
    deliverables: [
      "Itemized civil, canopy & MEP BOQ sheets",
      "Structured bank documentation checklists",
      "PESO / Fire / NHAI filing milestone tracking",
    ],
  },
  {
    id: "phase-4",
    label: "Phase IV",
    title: "Procurement & Construction",
    range: "Stages 16 – 18",
    stageNumbers: [16, 17, 18],
    summary:
      "Source verified structural steel & equipment vendors via RFQs while recording daily site progress reports and QHSE checklists.",
    deliverables: [
      "Vendor RFQ bidding & approved POs",
      "Daily site progress diaries & photo logs",
      "Structural & civil quality inspection gates",
    ],
  },
  {
    id: "phase-5",
    label: "Phase V",
    title: "Commissioning & Handover",
    range: "Stages 19 – 21",
    stageNumbers: [19, 20, 21],
    summary:
      "Coordinate pre-commissioning checks, equipment warranties, final as-built document control, and scheduled maintenance tracking.",
    deliverables: [
      "Testing & pre-commissioning readiness log",
      "As-built handover dossier & warranty register",
      "Post-handover AMC & maintenance schedule",
    ],
  },
] as const;

export function LifecyclePhaseExplorer() {
  const [activePhaseId, setActivePhaseId] = useState<string>("phase-2");
  const [showAllMatrix, setShowAllMatrix] = useState(false);

  const activePhase = PHASES.find((p) => p.id === activePhaseId) ?? PHASES[0];
  const activeStages = PROJECT_LIFECYCLE_STAGES.filter((st) =>
    (activePhase.stageNumbers as readonly number[]).includes(st.stageNumber),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
            <Layers className="h-4 w-4" /> Standardized Execution Framework
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            21-Stage Project Lifecycle Engine
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Click any execution phase below to inspect its governed stages, responsible departments, and client deliverables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAllMatrix((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition hover:border-gold-500/60 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-200"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-gold-500" />
            {showAllMatrix ? "Interactive Phase View" : "View All 21 Stages"}
          </button>
          <Link href="/industries/petrol-pump" className="btn-secondary">
            Full Petrol Pump Workflow <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {showAllMatrix ? (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {PROJECT_LIFECYCLE_STAGES.map((stage) => (
            <div
              key={stage.stageNumber}
              className="rounded-lg border border-slate-200 bg-white p-3 transition hover:border-gold-500/50 dark:border-charcoal-800 dark:bg-charcoal-900"
            >
              <div className="text-[11px] font-bold text-gold-600 dark:text-gold-400">
                STAGE {String(stage.stageNumber).padStart(2, "0")}
              </div>
              <div className="mt-1 text-xs font-semibold leading-snug">{stage.name}</div>
              <div className="mt-1 text-[10px] text-slate-500">Dept: {stage.deptCode}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Phase Selector Tabs */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {PHASES.map((phase) => {
              const selected = phase.id === activePhase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setActivePhaseId(phase.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? "border-gold-500 bg-navy-950 text-white shadow-md ring-1 ring-gold-500/40"
                      : "border-slate-200 bg-white text-slate-800 hover:border-gold-500/50 dark:border-charcoal-800 dark:bg-charcoal-900 dark:text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${selected ? "text-gold-400" : "text-gold-600 dark:text-gold-400"}`}>
                      {phase.label}
                    </span>
                    <span className={`text-[10px] font-medium ${selected ? "text-slate-300" : "text-slate-500"}`}>
                      {phase.range}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold leading-snug">{phase.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Phase Detail Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
                    {activePhase.label} · {activePhase.range}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold text-navy-900 dark:text-white">
                    {activePhase.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {activePhase.summary}
                  </p>
                </div>

                <ul className="space-y-2 border-t border-slate-200 pt-4 dark:border-charcoal-800">
                  {activePhase.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-7">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {activeStages.map((st) => (
                    <div
                      key={st.stageNumber}
                      className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-charcoal-800 dark:bg-navy-950/60"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-gold-600 dark:text-gold-400">
                          STAGE {String(st.stageNumber).padStart(2, "0")}
                        </span>
                        <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-semibold text-gold-400">
                          {st.deptCode}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
                        {st.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
