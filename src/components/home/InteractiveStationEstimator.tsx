"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Calculator, Fuel, ShieldAlert, Sun } from "lucide-react";
import { estimateSiteSustainability } from "@/lib/sustainability";

type FormatKey = "HIGHWAY_6" | "MODERN_4" | "COMPACT_2" | "COMMERCIAL_HUB";

const FORMATS: Record<
  FormatKey,
  {
    label: string;
    bays: number;
    canopySqFt: number;
    buildingSqFt: number;
    minPlotSqFt: number;
    summary: string;
  }
> = {
  HIGHWAY_6: {
    label: "Highway 6-Bay + EV Hub",
    bays: 6,
    canopySqFt: 4200,
    buildingSqFt: 1800,
    minPlotSqFt: 20000,
    summary: "Wide deceleration lane, 3 islands (6 bays), C-Store + driver rest room, EV bay.",
  },
  MODERN_4: {
    label: "Modern 4-Bay Outlet",
    bays: 4,
    canopySqFt: 3200,
    buildingSqFt: 1400,
    minPlotSqFt: 14000,
    summary: "Balanced 2-island forecourt, glass retail & service office, solar-ready roof.",
  },
  COMPACT_2: {
    label: "Urban / Rural 2-Bay",
    bays: 2,
    canopySqFt: 1900,
    buildingSqFt: 900,
    minPlotSqFt: 8500,
    summary: "Space-efficient 1-island footprint tailored for urban or B-class town plots.",
  },
  COMMERCIAL_HUB: {
    label: "Fuel + Commercial Plaza",
    bays: 4,
    canopySqFt: 3400,
    buildingSqFt: 3600,
    minPlotSqFt: 25000,
    summary: "Integrated fuel forecourt paired with multi-tenant retail & office complex.",
  },
};

export function InteractiveStationEstimator() {
  const [format, setFormat] = useState<FormatKey>("HIGHWAY_6");
  const [plotArea, setPlotArea] = useState(22000);
  const [evChargers, setEvChargers] = useState(2);

  const spec = FORMATS[format];
  const sustainability = estimateSiteSustainability({
    plotAreaSqFt: plotArea,
    canopyAreaSqFt: spec.canopySqFt,
    annualRainfallMm: 950,
    evChargersCount: evChargers,
  });

  const plotFits = plotArea >= spec.minPlotSqFt;
  const quoteNotes = encodeURIComponent(
    `Selected Concept: ${spec.label} (${spec.bays} bays, ~${spec.canopySqFt} sq.ft canopy, ~${spec.buildingSqFt} sq.ft building, ${evChargers} EV chargers).`
  );

  return (
    <div className="card overflow-hidden border-gold-500/35 bg-white p-6 shadow-xl dark:bg-charcoal-900 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-12 items-center">
        {/* Left Inputs */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-600 dark:text-gold-400">
              <Calculator className="h-3.5 w-3.5" /> Interactive Plot & Station Planner
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Check Your Land&apos;s Station Footprint Instantly
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Select a fuel station format and slide your plot area to preview conceptual canopy span, C-store sizing, and solar readiness.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(Object.keys(FORMATS) as FormatKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFormat(key)}
                className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                  format === key
                    ? "border-gold-500 bg-gold-500/15 text-gold-700 dark:text-gold-400"
                    : "border-slate-200 bg-slate-50 text-navy-900 hover:border-slate-400 dark:border-charcoal-700 dark:bg-charcoal-800/60 dark:text-slate-200"
                }`}
              >
                <Fuel className="mb-1.5 h-4 w-4 text-gold-500" />
                <div>{FORMATS[key].label}</div>
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-charcoal-800">
              <div className="flex justify-between text-xs font-semibold">
                <span>Available Plot Area</span>
                <span className="font-mono text-gold-500">{plotArea.toLocaleString("en-IN")} Sq.Ft</span>
              </div>
              <input
                type="range"
                aria-label="Available Plot Area in Square Feet"
                min={8000}
                max={40000}
                step={500}
                value={plotArea}
                onChange={(e) => setPlotArea(Number(e.target.value))}
                className="mt-3 w-full accent-gold-500"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                <span>8,000 Sq.Ft</span>
                <span>40,000 Sq.Ft</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-charcoal-800">
              <div className="flex justify-between text-xs font-semibold">
                <span>EV Fast-Charge Bays</span>
                <span className="font-mono text-emerald-500">{evChargers} Chargers</span>
              </div>
              <div className="mt-3 flex gap-2">
                {[0, 1, 2, 4].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setEvChargers(cnt)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                      evChargers === cnt
                        ? "bg-gold-500 text-navy-950"
                        : "bg-slate-100 dark:bg-navy-900"
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-800 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Conceptual sizing only. Exact setbacks, highway access, and PESO clearances depend on site survey and OMC/NHAI norms.
            </span>
          </div>
        </div>

        {/* Right Live Output Panel */}
        <div className="lg:col-span-5 rounded-2xl bg-navy-950 p-6 text-white border border-navy-800 space-y-5">
          <div className="flex items-center justify-between border-b border-navy-800 pb-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gold-400">Conceptual Sizing Output</div>
              <div className="font-display text-lg font-bold">{spec.label}</div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                plotFits ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
              }`}
            >
              {plotFits ? "PLOT ADEQUATE" : `REC ≥ ${spec.minPlotSqFt.toLocaleString("en-IN")} SQ.FT`}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">{spec.summary}</p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-navy-900 p-3">
              <div className="text-slate-400">Canopy Footprint</div>
              <div className="mt-1 font-display text-lg font-bold text-gold-400">
                {spec.canopySqFt.toLocaleString("en-IN")} Sq.Ft
              </div>
              <div className="text-[10px] text-slate-400">{spec.bays} Dispenser Bays</div>
            </div>
            <div className="rounded-xl bg-navy-900 p-3">
              <div className="text-slate-400">C-Store & Office</div>
              <div className="mt-1 font-display text-lg font-bold text-white">
                {spec.buildingSqFt.toLocaleString("en-IN")} Sq.Ft
              </div>
              <div className="text-[10px] text-slate-400">Glass Facade + MEP</div>
            </div>
            <div className="rounded-xl bg-navy-900 p-3">
              <div className="flex items-center gap-1 text-slate-400">
                <Sun className="h-3 w-3 text-gold-400" /> Solar Roof Potential
              </div>
              <div className="mt-1 font-display text-lg font-bold text-emerald-400">
                {sustainability.solarCapacityKwp} kWp
              </div>
              <div className="text-[10px] text-slate-400">~{sustainability.annualSolarKwh.toLocaleString("en-IN")} kWh/yr</div>
            </div>
            <div className="rounded-xl bg-navy-900 p-3">
              <div className="text-slate-400">EV Feeder Allowance</div>
              <div className="mt-1 font-display text-lg font-bold text-sky-400">
                {sustainability.evLoadKw} kW
              </div>
              <div className="text-[10px] text-slate-400">
                {sustainability.rainwaterHarvestLitersPerYear.toLocaleString("en-IN")} L/yr rain harvest
              </div>
            </div>
          </div>

          <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
            <Link
              href={`/quote?category=PETROL_PUMP&plot=${plotArea}&notes=${quoteNotes}`}
              className="btn-gold w-full text-xs"
            >
              Get Verified BOQ <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/studio-3d"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-gold-500/60"
            >
              <Box className="h-3.5 w-3.5 text-gold-400" /> Customize in 3D
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
