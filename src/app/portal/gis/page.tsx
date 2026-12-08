"use client";

import React, { useEffect, useState } from "react";
import { Leaf, MapPin, ShieldAlert, Sun } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { estimateSiteSustainability } from "@/lib/sustainability";

interface ProjectLocation {
  id: string;
  projectCode: string;
  name: string;
  category: string;
  location: string;
  plotAreaSqFt: number | null;
  status: string;
  isSample: boolean;
}

export default function GisAndSustainabilityPage() {
  const [projects, setProjects] = useState<ProjectLocation[]>([]);
  const [plotAreaSqFt, setPlotAreaSqFt] = useState(18500);
  const [canopyAreaSqFt, setCanopyAreaSqFt] = useState(3200);
  const [annualRainfallMm, setAnnualRainfallMm] = useState(950);
  const [evChargersCount, setEvChargersCount] = useState(2);

  useEffect(() => {
    fetch("/api/portal/projects")
      .then((r) => r.json())
      .then((d) => {
        const list: ProjectLocation[] = d.projects || [];
        setProjects(list);
        if (list[0]?.plotAreaSqFt) setPlotAreaSqFt(list[0].plotAreaSqFt);
      });
  }, []);

  const est = estimateSiteSustainability({
    plotAreaSqFt,
    canopyAreaSqFt,
    annualRainfallMm,
    evChargersCount,
  });

  return (
    <PortalShell
      title="GIS Site Intelligence & Sustainability Estimator"
      subtitle="Project location inventory, plot dimensions, conceptual solar PV capacity, rainwater harvesting, and EV bay sizing"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-500" />
          <p>
            <strong>Preliminary Conceptual Sizing Only:</strong> Solar PV yields, rainwater catchment volumes, and EV transformer load allowances are engineering reference estimates and must be verified via licensed site surveys and utility feasibility studies.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Site Location Registry */}
          <div className="card space-y-3">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <MapPin className="h-4 w-4 text-gold-500" /> Project Site Locations ({projects.length})
            </div>
            <div className="space-y-2 text-xs">
              {projects.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-charcoal-800">
                  <div>
                    <span className="font-mono font-bold text-gold-500">{p.projectCode}</span> · <strong>{p.name}</strong>
                    <div className="text-slate-500 mt-0.5">
                      Corridor / City: {p.location} · Plot: {p.plotAreaSqFt ? `${p.plotAreaSqFt.toLocaleString("en-IN")} Sq.Ft` : "TBD"}
                    </div>
                  </div>
                  {p.plotAreaSqFt && (
                    <button
                      onClick={() => setPlotAreaSqFt(p.plotAreaSqFt!)}
                      className="btn-secondary py-1 px-2 text-[11px]"
                    >
                      Load Plot
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Sustainability & Solar/EV Calculator */}
          <div className="card space-y-4">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <Leaf className="h-4 w-4 text-emerald-500" /> Sustainability & Energy Reference Model
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span>Plot Area (Sq.Ft)</span>
                <input type="number" className="input-field text-xs" value={plotAreaSqFt} onChange={(e) => setPlotAreaSqFt(Number(e.target.value))} />
              </label>
              <label className="space-y-1">
                <span>Canopy Roof Area (Sq.Ft)</span>
                <input type="number" className="input-field text-xs" value={canopyAreaSqFt} onChange={(e) => setCanopyAreaSqFt(Number(e.target.value))} />
              </label>
              <label className="space-y-1">
                <span>Avg. Annual Rainfall (mm)</span>
                <input type="number" className="input-field text-xs" value={annualRainfallMm} onChange={(e) => setAnnualRainfallMm(Number(e.target.value))} />
              </label>
              <label className="space-y-1">
                <span>Planned DC Fast EV Chargers</span>
                <input type="number" className="input-field text-xs" value={evChargersCount} onChange={(e) => setEvChargersCount(Number(e.target.value))} />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 text-xs dark:border-charcoal-800">
              <div className="rounded-lg bg-slate-100 p-3 dark:bg-navy-900">
                <div className="flex items-center gap-1 text-gold-500 font-semibold">
                  <Sun className="h-3.5 w-3.5" /> Conceptual Canopy Solar
                </div>
                <div className="mt-1 font-display text-lg font-bold">{est.solarCapacityKwp} kWp</div>
                <div className="text-[11px] text-slate-500">~{est.annualSolarKwh.toLocaleString("en-IN")} kWh / year</div>
              </div>
              <div className="rounded-lg bg-slate-100 p-3 dark:bg-navy-900">
                <div className="text-sky-400 font-semibold">Rainwater Catchment</div>
                <div className="mt-1 font-display text-lg font-bold">
                  {est.rainwaterHarvestLitersPerYear.toLocaleString("en-IN")} L/yr
                </div>
                <div className="text-[11px] text-slate-500">From {est.canopyAreaSqM} sq.m canopy</div>
              </div>
              <div className="rounded-lg bg-slate-100 p-3 dark:bg-navy-900">
                <div className="text-emerald-500 font-semibold">Plot Footprint</div>
                <div className="mt-1 font-display text-lg font-bold">{est.plotAreaSqM.toLocaleString("en-IN")} sq.m</div>
              </div>
              <div className="rounded-lg bg-slate-100 p-3 dark:bg-navy-900">
                <div className="text-amber-500 font-semibold">EV Feeder Allowance</div>
                <div className="mt-1 font-display text-lg font-bold">{est.evLoadKw} kW</div>
                <div className="text-[11px] text-slate-500">60 kW per DC fast bay</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
