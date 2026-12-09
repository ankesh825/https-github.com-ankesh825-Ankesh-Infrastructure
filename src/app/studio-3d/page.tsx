"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Camera,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  GitCompare,
  Layers,
  Maximize2,
  Moon,
  Printer,
  RotateCcw,
  Ruler,
  Save,
  ShieldAlert,
  Sun,
  Upload,
  Video,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import type {
  CameraPreset,
  ConceptStyle,
  StudioBridge,
  StudioConfig,
  ViewMode,
} from "@/components/studio3d/PetrolStationScene";

const PetrolStationCanvas = dynamic(
  () => import("@/components/studio3d/PetrolStationScene").then((m) => m.PetrolStationCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-navy-950 text-sm text-slate-300">
        Initializing High-Detail WebGL 3D Petrol Station Engine...
      </div>
    ),
  }
);

const CONCEPT_PRESETS: Record<ConceptStyle, Partial<StudioConfig>> = {
  MODERN: { canopyColor: "#0A1128", fasciaAccent: "#C8A24A", buildingFacade: "#E2E8F0", pavingColor: "#334155", bayCount: 4 },
  PREMIUM: { canopyColor: "#141B2D", fasciaAccent: "#D8BA67", buildingFacade: "#CBD5E1", pavingColor: "#1E293B", bayCount: 4 },
  MINIMALIST: { canopyColor: "#F8FAFC", fasciaAccent: "#0F172A", buildingFacade: "#FFFFFF", pavingColor: "#475569", bayCount: 4 },
  HIGHWAY: { canopyColor: "#1E293B", fasciaAccent: "#F59E0B", buildingFacade: "#E2E8F0", pavingColor: "#334155", bayCount: 6 },
  URBAN: { canopyColor: "#0F172A", fasciaAccent: "#38BDF8", buildingFacade: "#F1F5F9", pavingColor: "#1E293B", bayCount: 4 },
  COMPACT: { canopyColor: "#1E3A5F", fasciaAccent: "#C8A24A", buildingFacade: "#E2E8F0", pavingColor: "#475569", bayCount: 2 },
};

const INITIAL_CONFIG: StudioConfig = {
  conceptStyle: "MODERN",
  canopyColor: "#0A1128",
  fasciaAccent: "#C8A24A",
  buildingFacade: "#E2E8F0",
  pavingColor: "#334155",
  lightingMode: "DAY",
  bayCount: 4,
  explodeFactor: 0,
  sectionCut: 0,
  viewMode: "SOLID",
  autoRotate: false,
  showLabels: true,
  showDimensions: true,
  layers: {
    canopy: true,
    structure: true,
    islands: true,
    envelope: true,
    interior: true,
    underground: false,
    evZone: true,
    site: true,
    landscape: true,
    signage: true,
  },
};

interface RevisionItem {
  id: string;
  title: string;
  conceptStyle: ConceptStyle;
  revisionNumber: number;
  approvalLabel: string;
  configJson: string;
  createdAt: string;
  isSample: boolean;
}

export default function Studio3DPage() {
  const [config, setConfig] = useState<StudioConfig>(INITIAL_CONFIG);
  const [preset, setPreset] = useState<CameraPreset>("ISOMETRIC");
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [revTitle, setRevTitle] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [importedGlbUrl, setImportedGlbUrl] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<[string, string]>(["", ""]);
  const [showBlueprint, setShowBlueprint] = useState(true);
  const bridgeRef = useRef<StudioBridge | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const loadRevisions = useCallback(() => {
    fetch("/api/portal/designs")
      .then((r) => (r.ok ? r.json() : { revisions: [] }))
      .then((d) => setRevisions(d.revisions || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadRevisions();
  }, [loadRevisions]);

  const handleReady = useCallback((bridge: StudioBridge) => {
    bridgeRef.current = bridge;
  }, []);

  const applyConcept = (style: ConceptStyle) => {
    setConfig((prev) => ({
      ...prev,
      conceptStyle: style,
      ...CONCEPT_PRESETS[style],
    }));
  };

  const triggerPreset = (p: CameraPreset) => {
    setPreset(p);
    setPresetTrigger((n) => n + 1);
    if (p === "UNDERGROUND" && !config.layers.underground) {
      setConfig((prev) => ({
        ...prev,
        layers: { ...prev.layers, underground: true },
      }));
    }
  };

  const handleScreenshot = () => {
    const dataUrl = bridgeRef.current?.captureScreenshot();
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `ankesh-3d-petrol-station-${config.conceptStyle.toLowerCase()}.png`;
    a.click();
  };

  const handleFullscreen = () => {
    if (!viewportRef.current) return;
    if (!document.fullscreenElement) {
      viewportRef.current.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const handleSaveRevision = async () => {
    setSaveMessage(null);
    const title = revTitle.trim() || `${config.conceptStyle} Conceptual Station Design`;
    const res = await fetch("/api/portal/designs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        conceptStyle: config.conceptStyle,
        configJson: JSON.stringify(config),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSaveMessage(data.error || "Sign in to save revisions to database.");
    } else {
      setRevTitle("");
      setSaveMessage("Saved as Conceptual Design revision in ERP database.");
      loadRevisions();
    }
  };

  const loadSavedRevision = (rev: RevisionItem) => {
    try {
      const parsed = JSON.parse(rev.configJson);
      setConfig((prev) => ({
        ...prev,
        ...parsed,
        layers: { ...prev.layers, ...(parsed.layers || {}) },
      }));
      setSaveMessage(`Loaded Revision #${rev.revisionNumber} (${rev.approvalLabel.replace(/_/g, " ")})`);
    } catch {
      setSaveMessage("Could not parse revision configuration.");
    }
  };

  const handleGlbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (importedGlbUrl) URL.revokeObjectURL(importedGlbUrl);
    const objectUrl = URL.createObjectURL(file);
    setImportedGlbUrl(objectUrl);
    setSaveMessage(`Loaded external 3D model: ${file.name}`);
  };

  const updateRevisionApproval = async (id: string, approvalLabel: string) => {
    const res = await fetch("/api/portal/designs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approvalLabel }),
    });
    const d = await res.json();
    if (!res.ok) setSaveMessage(d.error || "Not authorized to change verification status.");
    else {
      setSaveMessage(`Revision updated to ${approvalLabel.replace(/_/g, " ")}.`);
      loadRevisions();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-navy-950">
      <SiteHeader />

      {/* Regulatory & Conceptual Status Banner */}
      <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-900 dark:text-amber-200">
        <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />
            <span>
              <strong>CONCEPTUAL 3D BIM & INTERNAL ENGINEERING VISUALIZATION:</strong> Underground fuel tanks, piping, hazardous-area electrical layouts, and structural engineering require qualified, licensed PESO & structural sign-off.
            </span>
          </div>
          <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-400">
            Engine: WebGL Three.js R3F
          </span>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="mx-auto grid w-full max-w-[1640px] flex-1 gap-4 p-4 lg:grid-cols-12">
        {/* Left Control Rail */}
        <aside className="no-print space-y-4 lg:col-span-3">
          <div className="card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-base font-bold text-navy-900 dark:text-white">
                3D Station Configurator
              </h1>
              <span className="rounded bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold text-gold-500">
                {config.bayCount}-BAY
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Architectural Concept
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(CONCEPT_PRESETS) as ConceptStyle[]).map((style) => (
                  <button
                    key={style}
                    onClick={() => applyConcept(style)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      config.conceptStyle === style
                        ? "border-gold-500 bg-gold-500/15 text-gold-500"
                        : "border-slate-200 hover:border-slate-400 dark:border-charcoal-700"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Exploded & Section Cutaway Sliders */}
            <div className="space-y-2.5 pt-1">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Exploded Architectural View</span>
                  <span className="font-mono text-gold-500">{Math.round(config.explodeFactor * 100)}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Exploded Architectural View"
                  min={0}
                  max={1}
                  step={0.05}
                  value={config.explodeFactor}
                  onChange={(e) => setConfig({ ...config, explodeFactor: Number(e.target.value) })}
                  className="mt-1 w-full accent-gold-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>BIM Section Cutaway Plane</span>
                  <span className="font-mono text-sky-400">{Math.round(config.sectionCut * 100)}%</span>
                </div>
                <input
                  type="range"
                  aria-label="BIM Section Cutaway Plane"
                  min={0}
                  max={1}
                  step={0.05}
                  value={config.sectionCut}
                  onChange={(e) => setConfig({ ...config, sectionCut: Number(e.target.value) })}
                  className="mt-1 w-full accent-sky-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Rendering & X-Ray Mode
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(["SOLID", "WIREFRAME", "TRANSPARENT", "CUTAWAY"] as ViewMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setConfig({ ...config, viewMode: mode })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                      config.viewMode === mode
                        ? "border-gold-500 bg-gold-500/15 text-gold-500"
                        : "border-slate-200 dark:border-charcoal-700"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  setConfig({ ...config, lightingMode: config.lightingMode === "DAY" ? "NIGHT" : "DAY" })
                }
                className="btn-secondary px-2 py-1.5 text-xs"
              >
                {config.lightingMode === "DAY" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-gold-400" />}
                {config.lightingMode === "DAY" ? "Night Mode" : "Day Mode"}
              </button>
              <button
                onClick={() => setConfig({ ...config, autoRotate: !config.autoRotate })}
                className={`btn-secondary px-2 py-1.5 text-xs ${config.autoRotate ? "border-gold-500 text-gold-500" : ""}`}
              >
                360° Orbit
              </button>
            </div>
          </div>

          {/* Customization */}
          <div className="card space-y-3 p-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Material Palette & Bays
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span>Canopy</span>
                <input
                  type="color"
                  value={config.canopyColor}
                  onChange={(e) => setConfig({ ...config, canopyColor: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-transparent"
                />
              </label>
              <label className="space-y-1">
                <span>Fascia LED</span>
                <input
                  type="color"
                  value={config.fasciaAccent}
                  onChange={(e) => setConfig({ ...config, fasciaAccent: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-transparent"
                />
              </label>
              <label className="space-y-1">
                <span>Building Facade</span>
                <input
                  type="color"
                  value={config.buildingFacade}
                  onChange={(e) => setConfig({ ...config, buildingFacade: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-transparent"
                />
              </label>
              <label className="space-y-1">
                <span>Forecourt</span>
                <input
                  type="color"
                  value={config.pavingColor}
                  onChange={(e) => setConfig({ ...config, pavingColor: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-transparent"
                />
              </label>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span>Dispenser Bays</span>
              <div className="flex gap-1">
                {[2, 4, 6].map((b) => (
                  <button
                    key={b}
                    onClick={() => setConfig({ ...config, bayCount: b })}
                    className={`rounded px-2.5 py-1 font-semibold ${
                      config.bayCount === b ? "bg-gold-500 text-navy-950" : "bg-slate-200 dark:bg-navy-800"
                    }`}
                  >
                    {b} Bays
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Layer Visibility */}
          <div className="card space-y-2 p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Layers className="h-3.5 w-3.5" /> Engineering & Architectural Layers
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {(Object.keys(config.layers) as Array<keyof StudioConfig["layers"]>).map((layerKey) => (
                <label key={layerKey} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.layers[layerKey]}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        layers: { ...config.layers, [layerKey]: e.target.checked },
                      })
                    }
                    className="accent-gold-500"
                  />
                  <span className="capitalize">{layerKey === "evZone" ? "EV Chargers" : layerKey === "underground" ? "UG Tanks/Pipes" : layerKey}</span>
                </label>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-1 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showLabels}
                  onChange={(e) => setConfig({ ...config, showLabels: e.target.checked })}
                  className="accent-gold-500"
                />
                <Eye className="h-3.5 w-3.5" /> Callouts
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showDimensions}
                  onChange={(e) => setConfig({ ...config, showDimensions: e.target.checked })}
                  className="accent-sky-400"
                />
                <Ruler className="h-3.5 w-3.5" /> Dimensions
              </label>
            </div>
          </div>
        </aside>

        {/* Center 3D WebGL Viewport + Live Synchronized Internal Drawing */}
        <section className="flex flex-col gap-4 lg:col-span-6">
          <div
            ref={viewportRef}
            className="relative h-[540px] lg:h-[640px] overflow-hidden rounded-xl border border-slate-200 bg-navy-950 shadow-xl dark:border-charcoal-800"
          >
            <PetrolStationCanvas
              config={config}
              preset={preset}
              presetTrigger={presetTrigger}
              importedGlbUrl={importedGlbUrl}
              onReady={handleReady}
            />

            {/* Floating Camera & Walkthrough Toolbar */}
            <div className="no-print absolute left-3 top-3 right-3 flex flex-wrap gap-1 rounded-lg bg-navy-950/85 p-1.5 backdrop-blur border border-charcoal-700">
              {(["ISOMETRIC", "FRONT", "REAR", "LEFT", "RIGHT", "TOP", "BOTTOM", "AERIAL", "UNDERGROUND"] as CameraPreset[]).map(
                (p) => (
                  <button
                    key={p}
                    onClick={() => triggerPreset(p)}
                    className={`rounded px-2 py-1 text-[10px] font-semibold transition ${
                      preset === p
                        ? "bg-gold-500 text-navy-950"
                        : "text-slate-200 hover:bg-navy-800"
                    }`}
                  >
                    {p === "UNDERGROUND" ? "UG TANKS" : p}
                  </button>
                )
              )}
              <button
                onClick={() => triggerPreset("WALKTHROUGH")}
                className={`ml-auto inline-flex items-center gap-1 rounded px-2.5 py-1 text-[10px] font-bold transition ${
                  preset === "WALKTHROUGH"
                    ? "bg-emerald-500 text-navy-950"
                    : "bg-navy-800 text-emerald-400 hover:bg-navy-700"
                }`}
              >
                <Video className="h-3 w-3" /> 3D Walkthrough
              </button>
            </div>

            {/* Bottom Action Bar */}
            <div className="no-print absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-navy-950/90 px-3 py-2 backdrop-blur border border-charcoal-700">
              <div className="text-[11px] text-slate-300">
                Orbit: Left-drag · Zoom: Scroll · Pan: Right-drag
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    setConfig(INITIAL_CONFIG);
                    triggerPreset("ISOMETRIC");
                  }}
                  className="rounded bg-navy-800 px-2.5 py-1 text-[11px] text-white hover:bg-navy-700 inline-flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
                <button
                  onClick={handleScreenshot}
                  className="rounded bg-navy-800 px-2.5 py-1 text-[11px] text-white hover:bg-navy-700 inline-flex items-center gap-1"
                >
                  <Camera className="h-3 w-3" /> PNG
                </button>
                <label className="cursor-pointer rounded bg-navy-800 px-2.5 py-1 text-[11px] text-white hover:bg-navy-700 inline-flex items-center gap-1">
                  <Upload className="h-3 w-3" /> Import GLB
                  <input type="file" accept=".glb,.gltf" onChange={handleGlbUpload} className="hidden" />
                </label>
                {importedGlbUrl && (
                  <button
                    onClick={() => {
                      URL.revokeObjectURL(importedGlbUrl);
                      setImportedGlbUrl(null);
                    }}
                    className="rounded bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-navy-950"
                  >
                    Use Parametric
                  </button>
                )}
                <button
                  onClick={() => bridgeRef.current?.exportGlb()}
                  className="rounded bg-gold-500 px-2.5 py-1 text-[11px] font-semibold text-navy-950 hover:bg-gold-400 inline-flex items-center gap-1"
                >
                  <Download className="h-3 w-3" /> Export GLB
                </button>
                <button
                  onClick={() => window.print()}
                  className="rounded bg-navy-800 px-2.5 py-1 text-[11px] text-white hover:bg-navy-700 inline-flex items-center gap-1"
                >
                  <Printer className="h-3 w-3" /> Sheet PDF
                </button>
                <button
                  onClick={handleFullscreen}
                  className="rounded bg-navy-800 px-2 py-1 text-[11px] text-white hover:bg-navy-700"
                  aria-label="Fullscreen"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Live Synchronized Internal Engineering 2D Drawing Sheet */}
          <div className="card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-bold">
                <Compass className="h-4 w-4 text-gold-500" />
                Live Internal Engineering & Site Plan Blueprint ({config.bayCount}-Bay Layout)
              </div>
              <button
                onClick={() => setShowBlueprint(!showBlueprint)}
                className="btn-secondary py-1 px-2.5 text-[11px]"
              >
                {showBlueprint ? "Collapse Blueprint" : "Expand Blueprint"}
              </button>
            </div>
            {showBlueprint && (
              <svg viewBox="0 0 800 320" className="w-full rounded-lg border border-charcoal-700 bg-[#060c1d]">
                <defs>
                  <pattern id="miniGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" />
                  </pattern>
                </defs>
                <rect width="800" height="320" fill="url(#miniGrid)" />
                {/* Site Boundary */}
                <rect x="20" y="20" width="760" height="280" fill="none" stroke="#64748b" strokeDasharray="6 3" />
                {/* C-Store & Office Internal Partitioning */}
                <rect x="210" y="34" width="320" height="82" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
                <line x1="400" y1="34" x2="400" y2="116" stroke="#e2e8f0" strokeWidth="1" />
                <text x="222" y="54" fill="#f8fafc" fontSize="10" fontFamily="monospace">RETAIL HALL + COOLERS + POS</text>
                <text x="412" y="54" fill="#f8fafc" fontSize="10" fontFamily="monospace">OFFICE & CONTROL</text>
                {/* EV Charging Bay */}
                {config.layers.evZone && (
                  <g>
                    <rect x="45" y="45" width="110" height="90" fill="#064e3b" fillOpacity="0.4" stroke="#22c55e" />
                    <text x="55" y="75" fill="#4ade80" fontSize="9" fontFamily="monospace">EV FAST BAY</text>
                  </g>
                )}
                {/* Canopy Footprint & Islands */}
                <rect x="190" y="145" width="380" height="125" fill="#1e293b" fillOpacity="0.5" stroke={config.fasciaAccent} strokeWidth="2" />
                <text x="202" y="162" fill={config.fasciaAccent} fontSize="10" fontFamily="monospace">
                  CANOPY SPAN ({config.bayCount} DISPENSER BAYS)
                </text>
                {(config.bayCount >= 6 ? [250, 365, 480] : config.bayCount >= 4 ? [290, 440] : [365]).map((ix, idx) => (
                  <g key={idx}>
                    <rect x={ix} y="178" width="28" height="72" rx="4" fill="#475569" stroke="#f8fafc" />
                    {/* Underground supply lines */}
                    <line x1={ix + 28} y1="214" x2="615" y2="214" stroke="#f59e0b" strokeDasharray="4 2" strokeWidth="1.2" />
                  </g>
                ))}
                {/* Conceptual Tank Pit & Vent Risers */}
                <rect x="615" y="150" width="135" height="115" fill="#7f1d1d" fillOpacity="0.22" stroke="#ef4444" strokeDasharray="4 3" />
                <text x="625" y="168" fill="#fca5a5" fontSize="9" fontFamily="monospace">UG TANK VAULT (REF)</text>
                <rect x="635" y="180" width="95" height="18" rx="4" fill="#f59e0b" fillOpacity="0.55" />
                <rect x="635" y="206" width="95" height="18" rx="4" fill="#38bdf8" fillOpacity="0.55" />
                <rect x="635" y="232" width="95" height="18" rx="4" fill="#22c55e" fillOpacity="0.55" />
                <text x="400" y="312" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                  CONCEPTUAL INTERNAL DRAWING — REQUIRES LICENSED PETROLEUM & STRUCTURAL ENGINEER VERIFICATION
                </text>
              </svg>
            )}
          </div>
        </section>

        {/* Right Panel: Revision History, Verification & Comparison */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="card space-y-3 p-4">
            <h2 className="font-display text-sm font-bold">Save Conceptual Revision</h2>
            <input
              className="input-field text-xs"
              placeholder="Revision title (e.g., Highway 6-Bay v2)"
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
            />
            <button onClick={handleSaveRevision} className="btn-gold w-full text-xs">
              <Save className="h-3.5 w-3.5" /> Save Revision to ERP
            </button>
            {saveMessage && (
              <div className="flex items-start gap-1.5 rounded bg-navy-900/10 p-2 text-[11px] text-gold-600 dark:bg-navy-800 dark:text-gold-400">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}
          </div>

          <div className="card space-y-3 p-4">
            <h2 className="font-display text-sm font-bold">
              {revisions.length > 0 ? "Project Design Revisions" : "Reference Station Presets"}
            </h2>
            <div className="space-y-2 max-h-[320px] overflow-y-auto">
              {revisions.length === 0 ? (
                <div className="space-y-2">
                  {[
                    { key: "HIGHWAY" as ConceptStyle, name: "Highway 6-Bay EV-Ready Layout", desc: "3 islands · 6 bays · EV fast bay" },
                    { key: "PREMIUM" as ConceptStyle, name: "Signature Gold 4-Bay Landmark", desc: "2 islands · 4 bays · Gold fascia" },
                    { key: "COMPACT" as ConceptStyle, name: "Compact Urban/Rural 2-Bay", desc: "1 island · 2 bays · Space-efficient" },
                  ].map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => applyConcept(tpl.key)}
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-left transition hover:border-gold-500 dark:border-charcoal-700"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold">{tpl.name}</span>
                        <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold-500">
                          {tpl.key}
                        </span>
                      </div>
                      <div className="mt-1 text-[10px] text-slate-500">{tpl.desc}</div>
                    </button>
                  ))}
                  <p className="pt-1 text-[11px] text-slate-500">
                    Sign in via the Client or Engineering Portal to save and compare project-specific revisions.
                  </p>
                </div>
              ) : (
                revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="w-full rounded-lg border border-slate-200 p-2.5 text-left transition hover:border-gold-500 dark:border-charcoal-700 space-y-2"
                  >
                    <button onClick={() => loadSavedRevision(rev)} className="w-full text-left">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold">Rev #{rev.revisionNumber}</span>
                        <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold-500">
                          {rev.approvalLabel.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-medium">{rev.title}</div>
                      <div className="mt-0.5 text-[10px] text-slate-500">
                        Style: {rev.conceptStyle}
                      </div>
                    </button>
                    <div className="flex gap-1 pt-1 border-t border-slate-200 dark:border-charcoal-800">
                      <button
                        onClick={() => updateRevisionApproval(rev.id, "UNDER_REVIEW")}
                        className="rounded bg-slate-200 px-2 py-0.5 text-[10px] dark:bg-navy-800"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => updateRevisionApproval(rev.id, "PROFESSIONALLY_VERIFIED")}
                        className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] text-white"
                      >
                        Verify (Eng/Founder)
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {revisions.length >= 2 && (
            <div className="card space-y-2 p-4">
              <div className="flex items-center gap-1.5 font-display text-xs font-bold">
                <GitCompare className="h-3.5 w-3.5 text-gold-500" /> Compare Concepts
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  aria-label="First revision to compare"
                  className="input-field py-1 text-[11px]"
                  value={compareIds[0] || revisions[0].id}
                  onChange={(e) => setCompareIds([e.target.value, compareIds[1] || revisions[1].id])}
                >
                  {revisions.map((r) => (
                    <option key={r.id} value={r.id}>Rev #{r.revisionNumber}</option>
                  ))}
                </select>
                <select
                  aria-label="Second revision to compare"
                  className="input-field py-1 text-[11px]"
                  value={compareIds[1] || revisions[1].id}
                  onChange={(e) => setCompareIds([compareIds[0] || revisions[0].id, e.target.value])}
                >
                  {revisions.map((r) => (
                    <option key={r.id} value={r.id}>Rev #{r.revisionNumber}</option>
                  ))}
                </select>
              </div>
              {(() => {
                const a = revisions.find((r) => r.id === (compareIds[0] || revisions[0].id));
                const b = revisions.find((r) => r.id === (compareIds[1] || revisions[1].id));
                if (!a || !b) return null;
                let cfgA: Partial<StudioConfig> = {};
                let cfgB: Partial<StudioConfig> = {};
                try { cfgA = JSON.parse(a.configJson); } catch {}
                try { cfgB = JSON.parse(b.configJson); } catch {}
                return (
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] text-slate-400">
                    <div className="rounded border border-slate-200 p-2 dark:border-charcoal-800">
                      <div className="font-bold text-white">{a.conceptStyle}</div>
                      <div>Bays: {cfgA.bayCount ?? 4}</div>
                      <div>Canopy: {cfgA.canopyColor}</div>
                    </div>
                    <div className="rounded border border-slate-200 p-2 dark:border-charcoal-800">
                      <div className="font-bold text-white">{b.conceptStyle}</div>
                      <div>Bays: {cfgB.bayCount ?? 4}</div>
                      <div>Canopy: {cfgB.canopyColor}</div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
