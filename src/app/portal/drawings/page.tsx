"use client";

import React, { useState } from "react";
import { Download, Layers, Printer, ShieldAlert, ZoomIn, ZoomOut } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

export default function Drawings2DViewerPage() {
  const [zoom, setZoom] = useState(1);
  const [layers, setLayers] = useState({
    siteBoundary: true,
    canopyGrid: true,
    floorPlan: true,
    electrical: true,
    plumbing: false,
    hvac: false,
    conceptualTankZone: true,
  });

  const downloadSvg = () => {
    const svg = document.getElementById("ankesh-2d-cad-svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ankesh-conceptual-2d-site-plan.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PortalShell
      title="Module 3: 2D Architectural & MEP Layout Viewer"
      subtitle="Conceptual Site Plan, Floor Plan, Structural Grid, Electrical, Plumbing, and HVAC layer inspection"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-500" />
          <p>
            <strong>CONCEPTUAL 2D ARCHITECTURAL REFERENCE — NOT FOR CONSTRUCTION:</strong> Hazardous-area zoning, underground tankage, earthing grids, and structural foundation drawings must be issued and stamped by qualified, licensed professionals.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-4">
          <aside className="no-print card space-y-4 p-4 h-fit">
            <div className="flex items-center gap-2 font-display text-sm font-bold">
              <Layers className="h-4 w-4 text-gold-500" /> CAD Discipline Layers
            </div>
            <div className="space-y-2 text-xs">
              {[
                { key: "siteBoundary", label: "Site Boundary & Setbacks" },
                { key: "canopyGrid", label: "Canopy & Structural Columns" },
                { key: "floorPlan", label: "Retail & Office Floor Plan" },
                { key: "electrical", label: "Electrical & Lighting Grid" },
                { key: "plumbing", label: "Plumbing & Storm Drainage" },
                { key: "hvac", label: "HVAC Ducting Concept" },
                { key: "conceptualTankZone", label: "Conceptual Tank Zone (Ref)" },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={layers[item.key as keyof typeof layers]}
                    onChange={(e) => setLayers({ ...layers, [item.key]: e.target.checked })}
                    className="accent-gold-500"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-charcoal-800">
              <button onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))} className="btn-secondary flex-1 py-1.5 text-xs">
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))} className="btn-secondary flex-1 py-1.5 text-xs">
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={downloadSvg} className="btn-gold py-1.5 text-xs">
                <Download className="h-3.5 w-3.5" /> SVG
              </button>
              <button onClick={() => window.print()} className="btn-secondary py-1.5 text-xs">
                <Printer className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          </aside>

          <div className="lg:col-span-3 card overflow-auto bg-navy-950 p-4">
            <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }} className="transition-transform">
              <svg
                id="ankesh-2d-cad-svg"
                viewBox="0 0 900 580"
                className="w-full min-w-[700px] rounded border border-charcoal-700 bg-[#070d1f]"
              >
                {/* CAD Grid */}
                <defs>
                  <pattern id="cadGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="0.6" />
                  </pattern>
                </defs>
                <rect width="900" height="580" fill="url(#cadGrid)" />

                {/* Site Boundary */}
                {layers.siteBoundary && (
                  <g>
                    <rect x="40" y="40" width="820" height="490" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="8 4" />
                    <text x="50" y="30" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                      HIGHWAY FRONTAGE / ENTRY-EXIT CIRCULATION APRON (CONCEPTUAL)
                    </text>
                    <path d="M 140 530 L 140 460" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arrow)" />
                    <text x="150" y="510" fill="#38bdf8" fontSize="10" fontFamily="monospace">ENTRY</text>
                    <text x="710" y="510" fill="#38bdf8" fontSize="10" fontFamily="monospace">EXIT</text>
                  </g>
                )}

                {/* Canopy & Structural Column Grid */}
                {layers.canopyGrid && (
                  <g>
                    <rect x="190" y="250" width="440" height="190" fill="#0f172a" fillOpacity="0.65" stroke="#C8A24A" strokeWidth="2.5" />
                    <text x="200" y="270" fill="#C8A24A" fontSize="11" fontFamily="monospace">CANOPY FOOTPRINT (4-BAY CONCEPT)</text>
                    {/* 4 Structural Columns */}
                    {[250, 570].map((cx) =>
                      [300, 390].map((cy) => (
                        <rect key={`${cx}-${cy}`} x={cx - 8} y={cy - 8} width="16" height="16" fill="#e2e8f0" stroke="#0A1128" />
                      ))
                    )}
                    {/* 2 Pump Islands */}
                    <rect x="295" y="295" width="42" height="105" rx="8" fill="#334155" stroke="#cbd5e1" />
                    <rect x="485" y="295" width="42" height="105" rx="8" fill="#334155" stroke="#cbd5e1" />
                  </g>
                )}

                {/* Retail & Office Floor Plan */}
                {layers.floorPlan && (
                  <g>
                    <rect x="230" y="75" width="360" height="130" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
                    <line x1="430" y1="75" x2="430" y2="205" stroke="#f8fafc" strokeWidth="1.5" />
                    <text x="245" y="100" fill="#f8fafc" fontSize="11" fontFamily="monospace">RETAIL CONVENIENCE HALL</text>
                    <text x="445" y="100" fill="#f8fafc" fontSize="11" fontFamily="monospace">SERVICE OFFICE & CONTROL</text>
                    <rect x="245" y="155" width="90" height="22" fill="none" stroke="#C8A24A" />
                    <text x="252" y="170" fill="#C8A24A" fontSize="9" fontFamily="monospace">POS COUNTER</text>
                  </g>
                )}

                {/* Electrical & Lighting Grid */}
                {layers.electrical && (
                  <g>
                    {[250, 350, 450, 550].map((lx) => (
                      <React.Fragment key={lx}>
                        <circle cx={lx} cy="315" r="5" fill="#fde047" />
                        <circle cx={lx} cy="375" r="5" fill="#fde047" />
                      </React.Fragment>
                    ))}
                    <line x1="560" y1="140" x2="560" y2="250" stroke="#facc15" strokeWidth="1.5" strokeDasharray="4 3" />
                    <text x="470" y="185" fill="#fde047" fontSize="10" fontFamily="monospace">DB PANEL (CONCEPT)</text>
                  </g>
                )}

                {/* Plumbing & Drainage */}
                {layers.plumbing && (
                  <g>
                    <polyline points="230,220 120,220 120,480" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="6 3" />
                    <text x="128" y="215" fill="#0ea5e9" fontSize="10" fontFamily="monospace">STORM & OIL-WATER SEPARATOR LINE (REF)</text>
                  </g>
                )}

                {/* HVAC */}
                {layers.hvac && (
                  <g>
                    <rect x="260" y="115" width="290" height="14" fill="none" stroke="#22c55e" strokeWidth="1.5" />
                    <text x="265" y="125" fill="#22c55e" fontSize="9" fontFamily="monospace">HVAC SUPPLY TRUNK (CONCEPT)</text>
                  </g>
                )}

                {/* Conceptual Tank Zone */}
                {layers.conceptualTankZone && (
                  <g>
                    <rect x="680" y="245" width="140" height="160" fill="#7f1d1d" fillOpacity="0.25" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="5 4" />
                    <text x="688" y="265" fill="#fca5a5" fontSize="10" fontFamily="monospace">CONCEPTUAL TANK</text>
                    <text x="688" y="280" fill="#fca5a5" fontSize="10" fontFamily="monospace">BUFFER ZONE</text>
                    <text x="688" y="295" fill="#fca5a5" fontSize="9" fontFamily="monospace">(PESO ENGINEER REQ)</text>
                  </g>
                )}

                {/* Mandatory Watermark */}
                <text x="450" y="562" textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="monospace">
                  ANKESH INFRASTRUCTURE — CONCEPTUAL 2D LAYOUT ONLY — REQUIRES QUALIFIED PROFESSIONAL SIGN-OFF
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
