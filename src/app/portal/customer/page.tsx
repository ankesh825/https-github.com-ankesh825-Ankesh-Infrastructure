"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Box, FolderKanban, LifeBuoy } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface CustomerOverview {
  projects: Array<{
    id: string;
    projectCode: string;
    name: string;
    category: string;
    currentStageNum: number;
    currentPhaseName: string;
    status: string;
    budget: number;
    isSample: boolean;
  }>;
  metrics: {
    totalInvoiced: number;
    totalCollected: number;
    outstandingReceivables: number;
  };
}

interface Revision {
  id: string;
  title: string;
  conceptStyle: string;
  revisionNumber: number;
  approvalLabel: string;
  customerNotes: string | null;
}

export default function CustomerPortalPage() {
  const [data, setData] = useState<CustomerOverview | null>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [noteByRev, setNoteByRev] = useState<Record<string, string>>({});
  const [ticketForm, setTicketForm] = useState({ subject: "", description: "", priority: "MEDIUM" });
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/overview")
      .then((r) => r.json())
      .then((d) => setData(d));
    fetch("/api/portal/designs")
      .then((r) => r.json())
      .then((d) => setRevisions(d.revisions || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sendDesignFeedback = async (id: string) => {
    setFeedbackMsg(null);
    const res = await fetch("/api/portal/designs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        approvalLabel: "UNDER_REVIEW",
        customerNotes: noteByRev[id] || "Customer reviewed concept.",
      }),
    });
    const out = await res.json();
    setFeedbackMsg(res.ok ? "Design feedback recorded." : out.error || "Unable to submit feedback.");
    if (res.ok) load();
  };

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);
    const res = await fetch("/api/portal/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ticketForm),
    });
    const out = await res.json();
    if (res.ok) {
      setTicketForm({ subject: "", description: "", priority: "MEDIUM" });
      setFeedbackMsg(`Ticket ${out.ticket.ticketCode} submitted to your Project Manager.`);
    } else {
      setFeedbackMsg(out.error || "Could not submit ticket.");
    }
  };

  return (
    <PortalShell
      title="Customer Experience Portal"
      subtitle="Tenant-isolated view of your projects, 21-stage milestones, conceptual 3D designs, invoices, and support"
    >
      <div className="space-y-6">
        {feedbackMsg && (
          <div className="rounded-lg border border-gold-500/40 bg-gold-500/10 p-3 text-xs text-gold-500">
            {feedbackMsg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card">
            <div className="text-xs text-slate-500">Your Projects</div>
            <div className="mt-1 font-display text-2xl font-bold">{data?.projects?.length ?? 0}</div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Total Invoiced</div>
            <div className="mt-1 font-display text-2xl font-bold">
              ₹{(data?.metrics?.totalInvoiced ?? 0).toLocaleString("en-IN")}
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Balance Outstanding</div>
            <div className="mt-1 font-display text-2xl font-bold text-gold-500">
              ₹{(data?.metrics?.outstandingReceivables ?? 0).toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Your Active Projects</h2>
            <Link href="/studio-3d" className="btn-gold py-1.5 px-3 text-xs">
              <Box className="h-3.5 w-3.5" /> Open 3D Design Studio
            </Link>
          </div>
          {(data?.projects || []).length === 0 ? (
            <p className="text-xs text-slate-500">No projects assigned to your account yet.</p>
          ) : (
            <div className="space-y-3">
              {data!.projects.map((p) => (
                <Link
                  key={p.id}
                  href={`/portal/projects/${p.id}`}
                  className="flex flex-wrap items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-gold-500 dark:border-charcoal-800"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <FolderKanban className="h-4 w-4 text-gold-500" />
                      <span className="font-mono text-xs text-gold-500">{p.projectCode}</span>
                      {p.isSample && (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-500">SAMPLE</span>
                      )}
                    </div>
                    <div className="mt-1 font-semibold text-sm">{p.name}</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-semibold text-gold-500">
                      Stage {p.currentStageNum}/21: {p.currentPhaseName}
                    </div>
                    <div className="text-slate-500">{p.status}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Conceptual 3D Design Review</h2>
            {revisions.length === 0 ? (
              <p className="text-xs text-slate-500">No design revisions available yet.</p>
            ) : (
              revisions.map((r) => (
                <div key={r.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <strong>Rev #{r.revisionNumber} — {r.title}</strong>
                    <span className="rounded bg-gold-500/15 px-2 py-0.5 text-[10px] font-semibold text-gold-500">
                      {r.approvalLabel.replace(/_/g, " ")}
                    </span>
                  </div>
                  {r.customerNotes && <div className="text-slate-500">Notes: {r.customerNotes}</div>}
                  <div className="flex gap-2">
                    <input
                      className="input-field py-1 text-xs"
                      placeholder="Add design feedback or change note..."
                      value={noteByRev[r.id] || ""}
                      onChange={(e) => setNoteByRev({ ...noteByRev, [r.id]: e.target.value })}
                    />
                    <button onClick={() => sendDesignFeedback(r.id)} className="btn-secondary py-1 px-2.5 text-xs shrink-0">
                      Send Review
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={submitTicket} className="card space-y-3 h-fit">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <LifeBuoy className="h-4 w-4 text-gold-500" /> Request Meeting / Support Ticket
            </div>
            <input required className="input-field text-xs" placeholder="Subject (e.g., Bank Consultation / Layout Change)" value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} />
            <select className="input-field text-xs" value={ticketForm.priority} onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
            <textarea required rows={3} className="input-field text-xs" placeholder="Details or preferred meeting slot..." value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} />
            <button type="submit" className="btn-gold text-xs w-full">Submit Request</button>
          </form>
        </div>
      </div>
    </PortalShell>
  );
}
