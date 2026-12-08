"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Play, Zap } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface Rule {
  id: string;
  name: string;
  triggerType: string;
  actionJson: string;
  isEnabled: boolean;
  lastRunAt: string | null;
}

export default function AutomationsPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [form, setForm] = useState({ name: "", triggerType: "DEADLINE_MISSED", description: "" });
  const [runResult, setRunResult] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/automations")
      .then((r) => r.json())
      .then((d) => setRules(d.rules || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const createRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_RULE", ...form }),
    });
    if (res.ok) {
      setForm({ name: "", triggerType: "DEADLINE_MISSED", description: "" });
      load();
    }
  };

  const evaluate = async (ruleId: string) => {
    const res = await fetch("/api/portal/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "EVALUATE_NOW", ruleId }),
    });
    const d = await res.json();
    setRunResult(d.summary || d.error);
    load();
  };

  const toggle = async (ruleId: string, isEnabled: boolean) => {
    await fetch("/api/portal/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_RULE", ruleId, isEnabled }),
    });
    load();
  };

  return (
    <PortalShell
      title="Module 14: Workflow Automation Engine"
      subtitle="Founder-configurable rules evaluating real leads, overdue stages, contracts, and due invoices"
    >
      <div className="space-y-6">
        <form onSubmit={createRule} className="card grid gap-3 sm:grid-cols-4">
          <input required className="input-field text-xs" placeholder="Automation Rule Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="input-field text-xs" value={form.triggerType} onChange={(e) => setForm({ ...form, triggerType: e.target.value })}>
            <option value="DEADLINE_MISSED">DEADLINE_MISSED</option>
            <option value="INVOICE_DUE">INVOICE_DUE</option>
            <option value="LEAD_CREATED">LEAD_CREATED</option>
            <option value="CONTRACT_APPROVED">CONTRACT_APPROVED</option>
          </select>
          <input required className="input-field text-xs" placeholder="Action / Escalation Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className="btn-gold text-xs">
            <Zap className="h-3.5 w-3.5" /> Add Rule
          </button>
        </form>

        {runResult && (
          <div className="rounded-lg border border-gold-500/40 bg-gold-500/10 p-3 text-xs text-gold-500">
            Execution Result: {runResult}
          </div>
        )}

        <div className="space-y-3">
          {rules.length === 0 ? (
            <div className="card text-xs text-slate-500">No automation rules configured yet. Create one above to evaluate overdue stages, unpaid invoices, or new leads.</div>
          ) : (
            rules.map((r) => (
              <div key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                <div>
                  <div className="font-bold text-sm">{r.name}</div>
                  <div className="text-slate-500">
                    Trigger: <span className="font-mono text-gold-500">{r.triggerType}</span> · Last Run:{" "}
                    {r.lastRunAt ? new Date(r.lastRunAt).toLocaleString() : "Never"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggle(r.id, !r.isEnabled)} className="btn-secondary py-1 px-2.5 text-xs">
                    {r.isEnabled ? "Enabled" : "Disabled"}
                  </button>
                  <button onClick={() => evaluate(r.id)} className="btn-gold py-1 px-2.5 text-xs">
                    <Play className="h-3 w-3" /> Run Check
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PortalShell>
  );
}
