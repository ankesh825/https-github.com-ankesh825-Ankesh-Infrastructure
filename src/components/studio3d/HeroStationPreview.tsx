"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Box, Layers, Moon, Play, Sun } from "lucide-react";
import { ArchitecturalVisual } from "@/components/visuals/ArchitecturalVisual";
import type { ConceptStyle, StudioBridge, StudioConfig } from "./PetrolStationScene";

const PetrolStationCanvas = dynamic(
  () => import("./PetrolStationScene").then((m) => m.PetrolStationCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-navy-900 text-xs text-slate-300">
        Initializing Interactive 3D Fuel Station...
      </div>
    ),
  }
);

const HERO_STYLES: Record<
  "PREMIUM" | "HIGHWAY" | "MODERN" | "MINIMALIST",
  { label: string; canopy: string; accent: string; facade: string; bays: number; span: string; plotHint: string }
> = {
  PREMIUM: { label: "Signature Gold", canopy: "#0A1128", accent: "#C8A24A", facade: "#E2E8F0", bays: 4, span: "17.5m × 10.5m", plotHint: "14,000+ Sq.Ft" },
  HIGHWAY: { label: "Highway 6-Bay", canopy: "#1E293B", accent: "#F59E0B", facade: "#F1F5F9", bays: 6, span: "24.0m × 12.0m", plotHint: "20,000+ Sq.Ft" },
  MODERN: { label: "Urban Electric", canopy: "#0F172A", accent: "#38BDF8", facade: "#FFFFFF", bays: 4, span: "17.5m × 10.5m", plotHint: "12,500+ Sq.Ft" },
  MINIMALIST: { label: "Minimalist", canopy: "#F8FAFC", accent: "#0F172A", facade: "#FFFFFF", bays: 4, span: "16.5m × 10.0m", plotHint: "12,000+ Sq.Ft" },
};

export function HeroStationPreview() {
  const [styleKey, setStyleKey] = useState<keyof typeof HERO_STYLES>("PREMIUM");
  const [lightingMode, setLightingMode] = useState<"DAY" | "NIGHT">("NIGHT");
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [interactive3D, setInteractive3D] = useState(false);

  const active = HERO_STYLES[styleKey];

  const config: StudioConfig = {
    conceptStyle: styleKey as ConceptStyle,
    canopyColor: active.canopy,
    fasciaAccent: active.accent,
    buildingFacade: active.facade,
    pavingColor: "#334155",
    lightingMode,
    bayCount: active.bays,
    explodeFactor,
    sectionCut: 0,
    viewMode: "SOLID",
    autoRotate: true,
    showLabels: false,
    showDimensions: false,
    layers: {
      canopy: true,
      structure: true,
      islands: true,
      envelope: true,
      interior: true,
      underground: explodeFactor > 0,
      evZone: true,
      site: true,
      landscape: true,
      signage: true,
    },
  };

  const handleReady = useCallback((_bridge: StudioBridge) => {}, []);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold-500/35 bg-navy-900 shadow-[0_24px_70px_-15px_rgba(200,162,74,0.22)]">
      {/* Top Configurator Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-800 bg-navy-950/95 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-semibold text-gold-400">
          <Box className="h-4 w-4" />
          <span>Interactive 3D Station Preview</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setInteractive3D(true);
              setLightingMode((m) => (m === "DAY" ? "NIGHT" : "DAY"));
            }}
            className="inline-flex items-center gap-1 rounded-md border border-charcoal-700 bg-navy-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-gold-500"
          >
            {lightingMode === "DAY" ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3 text-gold-400" />}
            {lightingMode === "DAY" ? "Night" : "Day"}
          </button>
          <button
            type="button"
            onClick={() => {
              setInteractive3D(true);
              setExplodeFactor((v) => (v > 0 ? 0 : 0.65));
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
              explodeFactor > 0
                ? "border-gold-500 bg-gold-500 text-navy-950"
                : "border-charcoal-700 bg-navy-900 text-slate-200 hover:border-gold-500"
            }`}
          >
            <Layers className="h-3 w-3" />
            {explodeFactor > 0 ? "Assemble" : "Explode + UG"}
          </button>
        </div>
      </div>

      {/* Interactive Style Switcher Pills */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-navy-800/80 bg-navy-950/80 px-4 py-2">
        {(Object.keys(HERO_STYLES) as Array<keyof typeof HERO_STYLES>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setStyleKey(k)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              styleKey === k
                ? "bg-gold-500 text-navy-950"
                : "bg-navy-800/90 text-slate-300 hover:bg-navy-700 hover:text-white"
            }`}
          >
            {HERO_STYLES[k].label}
          </button>
        ))}
      </div>

      {/* Instant LCP Preview Stage or On-Demand Live WebGL Stage */}
      <div className="relative h-[320px] sm:h-[380px] bg-navy-950">
        {interactive3D ? (
          <PetrolStationCanvas
            config={config}
            preset="ISOMETRIC"
            presetTrigger={0}
            onReady={handleReady}
          />
        ) : (
          <div className="relative h-full w-full">
            <ArchitecturalVisual variant="station" className="h-full w-full opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-gold-500/35 bg-navy-950/85 p-3.5 backdrop-blur">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-gold-400">
                  {active.label} &bull; {active.bays} Dispenser Bays
                </div>
                <div className="mt-0.5 text-xs font-semibold text-white">
                  Canopy {active.span} &bull; Recommended Plot {active.plotHint}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInteractive3D(true)}
                className="btn-gold py-2 px-3.5 text-xs"
              >
                <Play className="h-3.5 w-3.5" /> Activate Live 3D View
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-navy-800 bg-navy-950/95 px-4 py-2.5 text-[11px]">
        <span className="text-slate-300">
          {active.bays}-Bay Conceptual Massing &middot; {interactive3D ? "Drag to rotate 360°" : "Instant preview mode"}
        </span>
        <Link href="/studio-3d" className="inline-flex items-center gap-1 font-semibold text-gold-400 hover:underline">
          Open Full Engineering Studio &amp; CAD Blueprint <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
