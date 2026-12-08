"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ClipboardList, HardHat } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface SiteData {
  siteReports: Array<{
    id: string;
    reportDate: string;
    weatherNotes: string | null;
    labourCount: number;
    progressNotes: string;
    safetyNotes: string | null;
    delays: string | null;
    approved: boolean;
    project: { projectCode: string; name: string };
  }>;
  inspections: Array<{
    id: string;
    title: string;
    inspector: string;
    status: string;
    findings: string | null;
    inspectedAt: string;
    project: { projectCode: string };
  }>;
  projects: Array<{ id: string; projectCode: string; name: string }>;
}

export default function SitePortalPage() {
  const [data, setData] = useState<SiteData | null>(null);
  const [dpr, setDpr] = useState({ projectId: "", labourCount: "12", weatherNotes: "", progressNotes: "", safetyNotes: "", delays: "" });
  const [insp, setInsp] = useState({ projectId: "", title: "", inspector: "", status: "SCHEDULED", findings: "" });

  const load = useCallback(() => {
    fetch("/api/portal/site")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.projects?.length) {
          setDpr((f) => ({ ...f, projectId: f.projectId || d.projects[0].id }));
          setInsp((f) => ({ ...f, projectId: f.projectId || d.projects[0].id }));
        }
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitDpr = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/site", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_DPR", ...dpr, labourCount: Number(dpr.labourCount) }),
    });
    if (res.ok) {
      setDpr((f) => ({ ...f, weatherNotes: "", progressNotes: "", safetyNotes: "", delays: "" }));
      load();
    }
  };

  const approveDpr = async (reportId: string) => {
    await fetch("/api/portal/site", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "APPROVE_DPR", reportId }),
    });
    load();
  };

  const submitInsp = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/site", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_INSPECTION", ...insp }),
    });
    if (res.ok) {
      setInsp((f) => ({ ...f, title: "", inspector: "", findings: "" }));
      load();
    }
  };

  return (
    <PortalShell
      title="Construction Site Management & Inspections"
      subtitle="Mobile-friendly daily progress reports (DPR), labour deployment, weather/delay logs, and quality inspections"
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={submitDpr} className="card space-y-3">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <HardHat className="h-4 w-4 text-gold-500" /> Submit Daily Progress Report (DPR)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select className="input-field text-xs" value={dpr.projectId} onChange={(e) => setDpr({ ...dpr, projectId: e.target.value })}>
                {(data?.projects || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
                ))}
              </select>
              <input required type="number" min="0" className="input-field text-xs" placeholder="Labour Count" value={dpr.labourCount} onChange={(e) => setDpr({ ...dpr, labourCount: e.target.value })} />
            </div>
            <input className="input-field text-xs" placeholder="Weather & Site Conditions" value={dpr.weatherNotes} onChange={(e) => setDpr({ ...dpr, weatherNotes: e.target.value })} />
            <textarea required rows={3} className="input-field text-xs" placeholder="Work Completed Today..." value={dpr.progressNotes} onChange={(e) => setDpr({ ...dpr, progressNotes: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className="input-field text-xs" placeholder="Safety Observations / PPE" value={dpr.safetyNotes} onChange={(e) => setDpr({ ...dpr, safetyNotes: e.target.value })} />
              <input className="input-field text-xs" placeholder="Delay Notes (if any)" value={dpr.delays} onChange={(e) => setDpr({ ...dpr, delays: e.target.value })} />
            </div>
            <button type="submit" className="btn-gold text-xs w-full">Submit Site Diary</button>
          </form>

          <form onSubmit={submitInsp} className="card space-y-3">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <ClipboardList className="h-4 w-4 text-gold-500" /> Record Quality / Safety Inspection
            </div>
            <select className="input-field text-xs" value={insp.projectId} onChange={(e) => setInsp({ ...insp, projectId: e.target.value })}>
              {(data?.projects || []).map((p) => (
                <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input required className="input-field text-xs" placeholder="Inspection Title (e.g., Foundation Rebar)" value={insp.title} onChange={(e) => setInsp({ ...insp, title: e.target.value })} />
              <input required className="input-field text-xs" placeholder="Authorized Inspector Name" value={insp.inspector} onChange={(e) => setInsp({ ...insp, inspector: e.target.value })} />
            </div>
            <select className="input-field text-xs" value={insp.status} onChange={(e) => setInsp({ ...insp, status: e.target.value })}>
              {["SCHEDULED", "PASSED", "DEFECTS_FOUND", "REINSPECTION"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <textarea rows={2} className="input-field text-xs" placeholder="Findings / Corrective Action..." value={insp.findings} onChange={(e) => setInsp({ ...insp, findings: e.target.value })} />
            <button type="submit" className="btn-primary text-xs w-full">Log Inspection Record</button>
          </form>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Site Diary History</h2>
            {(data?.siteReports || []).length === 0 ? (
              <p className="text-xs text-slate-500">No daily site reports recorded yet.</p>
            ) : (
              data!.siteReports.map((r) => (
                <div key={r.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-gold-500">{r.project.projectCode}</span>
                    {r.approved ? (
                      <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                      </span>
                    ) : (
                      <button onClick={() => approveDpr(r.id)} className="rounded bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-navy-950">
                        Approve DPR
                      </button>
                    )}
                  </div>
                  <div className="text-slate-500">
                    {new Date(r.reportDate).toLocaleDateString()} · Labour: {r.labourCount} {r.weatherNotes ? `· Weather: ${r.weatherNotes}` : ""}
                  </div>
                  <p>{r.progressNotes}</p>
                </div>
              ))
            )}
          </div>

          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Inspection Log</h2>
            {(data?.inspections || []).length === 0 ? (
              <p className="text-xs text-slate-500">No inspections recorded yet.</p>
            ) : (
              data!.inspections.map((ins) => (
                <div key={ins.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{ins.title}</span>
                    <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold dark:bg-navy-800">{ins.status}</span>
                  </div>
                  <div className="text-slate-500">{ins.project.projectCode} · Inspector: {ins.inspector}</div>
                  {ins.findings && <p className="text-slate-400">{ins.findings}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
