"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Landmark, LifeBuoy, ShieldAlert } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface Ticket {
  id: string;
  ticketCode: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  customer: { user: { name: string; email: string } };
}

const LOAN_CHECKLIST = [
  "Land ownership / Lease deed & site dimension survey",
  "OMC Letter of Intent (LOI) or dealership allotment record (if petrol pump)",
  "Preliminary project cost estimate & itemized BOQ summary",
  "Applicant KYC, audited financials & income tax returns",
  "Customer-signed authorization before any lender document sharing",
];

export default function SupportAndFinancingDeskPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [form, setForm] = useState({ subject: "", description: "", priority: "MEDIUM" });
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/tickets")
      .then((r) => (r.ok ? r.json() : { tickets: [] }))
      .then((d) => setTickets(d.tickets || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/portal/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (res.ok) {
      setForm({ subject: "", description: "", priority: "MEDIUM" });
      setMsg(`Support ticket ${d.ticket.ticketCode} created.`);
      load();
    } else {
      setMsg(d.error || "Only Customer accounts can submit new tickets.");
    }
  };

  const updateStatus = async (ticketId: string, status: string) => {
    await fetch("/api/portal/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, status }),
    });
    load();
  };

  return (
    <PortalShell
      title="Support Tickets & Financing Coordination Desk"
      subtitle="Customer support resolution and regulated lender documentation checklist"
    >
      <div className="space-y-6">
        {/* Financing & Bank Coordination Guardrail */}
        <div className="card space-y-3 border-amber-500/30 bg-amber-500/5">
          <div className="flex items-center gap-2 font-display text-base font-bold text-gold-500">
            <Landmark className="h-5 w-5" /> Customer Financing Documentation Checklist
          </div>
          <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Ankesh Infrastructure assists with document organization only. We never guarantee loan approval, fabricate eligibility, or submit applications without explicit customer authorization. Credit decisions remain with regulated lenders.
            </span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
            {LOAN_CHECKLIST.map((item) => (
              <li key={item} className="rounded border border-slate-200 p-2 dark:border-charcoal-800">
                • {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={createTicket} className="card space-y-3 h-fit">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <LifeBuoy className="h-4 w-4 text-gold-500" /> Raise Customer Support Ticket
            </div>
            {msg && <div className="text-xs text-gold-500">{msg}</div>}
            <input required className="input-field text-xs" placeholder="Ticket Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <select className="input-field text-xs" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
            <textarea required rows={3} className="input-field text-xs" placeholder="Describe your query or change request..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <button type="submit" className="btn-gold text-xs w-full">Submit Support Ticket</button>
          </form>

          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Support Ticket Queue ({tickets.length})</h2>
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500">No support tickets logged.</p>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-gold-500">{t.ticketCode} · {t.priority}</span>
                    <select className="input-field w-32 py-0.5 text-[11px]" value={t.status} onChange={(e) => updateStatus(t.id, e.target.value)}>
                      {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="font-semibold">{t.subject}</div>
                  <div className="text-slate-500">From: {t.customer.user.name}</div>
                  <p className="text-slate-400">{t.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
