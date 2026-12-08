"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Wrench } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface FacilityItem {
  id: string;
  equipmentOrArea: string;
  warrantyProvider: string | null;
  warrantyExpiry: string | null;
  nextServiceDate: string | null;
  status: string;
  serviceNotes: string | null;
  project: { projectCode: string; name: string };
}

export default function FacilityPortalPage() {
  const [items, setItems] = useState<FacilityItem[]>([]);
  const [projects, setProjects] = useState<Array<{ id: string; projectCode: string; name: string }>>([]);
  const [form, setForm] = useState({
    projectId: "",
    equipmentOrArea: "",
    warrantyProvider: "",
    warrantyExpiry: "",
    nextServiceDate: "",
    serviceNotes: "",
  });

  const load = useCallback(() => {
    fetch("/api/portal/facility")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        const projs = d.projects || [];
        setProjects(projs);
        if (projs.length && !form.projectId) setForm((f) => ({ ...f, projectId: projs[0].id }));
      });
  }, [form.projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const addSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/facility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm((f) => ({
        ...f,
        equipmentOrArea: "",
        warrantyProvider: "",
        warrantyExpiry: "",
        nextServiceDate: "",
        serviceNotes: "",
      }));
      load();
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/portal/facility", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <PortalShell
      title="Facility Management & Post-Handover Maintenance"
      subtitle="Equipment warranties, post-handover Stage 21 maintenance schedules, and service inspection records"
    >
      <div className="space-y-6">
        <form onSubmit={addSchedule} className="card grid gap-2 sm:grid-cols-3">
          <select className="input-field text-xs" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
            ))}
          </select>
          <input required className="input-field text-xs" placeholder="Equipment / Facility Area (e.g., Canopy LED Grid)" value={form.equipmentOrArea} onChange={(e) => setForm({ ...form, equipmentOrArea: e.target.value })} />
          <input className="input-field text-xs" placeholder="Warranty Provider" value={form.warrantyProvider} onChange={(e) => setForm({ ...form, warrantyProvider: e.target.value })} />
          <label className="text-[11px] text-slate-500">
            Warranty Expiry
            <input type="date" className="input-field mt-0.5 text-xs" value={form.warrantyExpiry} onChange={(e) => setForm({ ...form, warrantyExpiry: e.target.value })} />
          </label>
          <label className="text-[11px] text-slate-500">
            Next Scheduled Service
            <input type="date" className="input-field mt-0.5 text-xs" value={form.nextServiceDate} onChange={(e) => setForm({ ...form, nextServiceDate: e.target.value })} />
          </label>
          <div className="flex items-end">
            <button type="submit" className="btn-gold text-xs w-full">Schedule Maintenance</button>
          </div>
        </form>

        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="card text-xs text-slate-500">No facility maintenance schedules logged yet.</div>
          ) : (
            items.map((it) => (
              <div key={it.id} className="card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Wrench className="h-4 w-4 text-gold-500" />
                    {it.equipmentOrArea}
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {it.project.projectCode} · Warranty: {it.warrantyProvider || "N/A"}{" "}
                    {it.warrantyExpiry ? `(Expires ${new Date(it.warrantyExpiry).toLocaleDateString()})` : ""}
                  </div>
                  {it.nextServiceDate && (
                    <div className="text-gold-500 mt-0.5 inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Next Inspection: {new Date(it.nextServiceDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <select className="input-field w-36 py-1 text-xs" value={it.status} onChange={(e) => updateStatus(it.id, e.target.value)}>
                  {["SCHEDULED", "COMPLETED", "OVERDUE"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      </div>
    </PortalShell>
  );
}
