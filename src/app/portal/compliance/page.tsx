"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface ComplianceItem {
  id: string;
  title: string;
  category: string;
  authority: string | null;
  status: string;
  expiryDate: string | null;
  notes: string | null;
  project: { projectCode: string; name: string } | null;
}

export default function CompliancePortalPage() {
  const [records, setRecords] = useState<ComplianceItem[]>([]);
  const [form, setForm] = useState({
    title: "",
    category: "STATUTORY_TRACKING",
    authority: "",
    status: "REQUIRED",
    notes: "",
  });

  const load = useCallback(() => {
    fetch("/api/portal/compliance")
      .then((r) => r.json())
      .then((d) => setRecords(d.records || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/compliance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ title: "", category: "STATUTORY_TRACKING", authority: "", status: "REQUIRED", notes: "" });
      load();
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/portal/compliance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <PortalShell
      title="Legal, Safety & Compliance Tracking"
      subtitle="Track required licenses, insurance, credentials, and statutory filings"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-500" />
          <p>
            Tracking a document or filing status inside this ERP does not grant or represent government, PESO, Fire, or municipal regulatory approval. Qualified licensed professionals must submit and verify statutory approvals.
          </p>
        </div>

        <form onSubmit={addRecord} className="card grid gap-3 sm:grid-cols-4">
          <input required className="input-field text-xs sm:col-span-2" placeholder="Document / License Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select className="input-field text-xs" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["STATUTORY_TRACKING", "LICENSE", "INSURANCE", "PROFESSIONAL_CREDENTIAL", "SAFETY_INSPECTION"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input className="input-field text-xs" placeholder="Issuing Authority" value={form.authority} onChange={(e) => setForm({ ...form, authority: e.target.value })} />
          <input className="input-field text-xs sm:col-span-3" placeholder="Compliance Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button type="submit" className="btn-gold text-xs">Add Tracked Record</button>
        </form>

        <div className="space-y-3">
          {records.map((rec) => (
            <div key={rec.id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <div className="font-semibold text-sm">{rec.title}</div>
                <div className="text-xs text-slate-500">
                  {rec.category} · Authority: {rec.authority || "N/A"} {rec.project ? `· ${rec.project.projectCode}` : ""}
                </div>
                {rec.notes && <div className="mt-1 text-xs text-slate-400">{rec.notes}</div>}
              </div>
              <select
                className="input-field w-44 py-1 text-xs"
                value={rec.status}
                onChange={(e) => updateStatus(rec.id, e.target.value)}
              >
                {["REQUIRED", "SUBMITTED", "UNDER_REVIEW", "VERIFIED", "REJECTED", "EXPIRED"].map((s) => (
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
