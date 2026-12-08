"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Wrench } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface AssetRow {
  id: string;
  assetCode: string;
  name: string;
  assetType: string;
  status: string;
  assignedProject: string | null;
  nextMaintenanceAt: string | null;
}

export default function AssetsPortalPage() {
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [form, setForm] = useState({ name: "", assetType: "MACHINERY", assignedProject: "", nextMaintenanceAt: "" });

  const load = useCallback(() => {
    fetch("/api/portal/assets")
      .then((r) => r.json())
      .then((d) => setAssets(d.assets || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: "", assetType: "MACHINERY", assignedProject: "", nextMaintenanceAt: "" });
      load();
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/portal/assets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <PortalShell
      title="Asset & Equipment Management"
      subtitle="Construction machinery, site vehicles, tools, allocation tracking, and maintenance schedules"
    >
      <div className="space-y-6">
        <form onSubmit={addAsset} className="card grid gap-3 sm:grid-cols-5">
          <input required className="input-field text-xs sm:col-span-2" placeholder="Equipment / Vehicle Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="input-field text-xs" value={form.assetType} onChange={(e) => setForm({ ...form, assetType: e.target.value })}>
            {["MACHINERY", "VEHICLE", "TOOL", "OFFICE_ASSET"].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <input className="input-field text-xs" placeholder="Assigned Project Code" value={form.assignedProject} onChange={(e) => setForm({ ...form, assignedProject: e.target.value })} />
          <button type="submit" className="btn-gold text-xs">Register Asset</button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((a) => (
            <div key={a.id} className="card space-y-2 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-gold-500">{a.assetCode}</span>
                <Wrench className="h-4 w-4 text-slate-400" />
              </div>
              <div className="font-semibold text-sm">{a.name}</div>
              <div className="text-slate-500">{a.assetType} · Project: {a.assignedProject || "Pool"}</div>
              <select className="input-field py-1 text-xs" value={a.status} onChange={(e) => updateStatus(a.id, e.target.value)}>
                {["AVAILABLE", "ALLOCATED", "MAINTENANCE", "RETIRED"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
