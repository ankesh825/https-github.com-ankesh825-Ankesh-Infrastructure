"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileCheck2, FileText, Search, ShieldAlert } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface DocControlData {
  documents: Array<{
    id: string;
    title: string;
    category: string;
    version: number;
    fileUrl: string;
    approvalStatus: string;
    expiryDate: string | null;
    project: { projectCode: string; name: string };
  }>;
  contracts: Array<{
    id: string;
    contractCode: string;
    title: string;
    partyType: string;
    contractValue: number;
    status: string;
    project: { projectCode: string };
  }>;
  proposals: Array<{
    id: string;
    proposalCode: string;
    title: string;
    estimatedTotal: number;
    status: string;
    project: { projectCode: string } | null;
  }>;
  projects: Array<{ id: string; projectCode: string; name: string }>;
}

export default function DocumentControlPage() {
  const [data, setData] = useState<DocControlData | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [docForm, setDocForm] = useState({ projectId: "", title: "", category: "DRAWING", fileUrl: "", version: "1", expiryDate: "" });
  const [cntForm, setCntForm] = useState({ projectId: "", title: "", partyType: "CUSTOMER", contractValue: "" });

  const load = useCallback(() => {
    fetch("/api/portal/documents")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.projects?.length) {
          setDocForm((f) => ({ ...f, projectId: f.projectId || d.projects[0].id }));
          setCntForm((f) => ({ ...f, projectId: f.projectId || d.projects[0].id }));
        }
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const postAction = async (payload: Record<string, unknown>) => {
    setError(null);
    const res = await fetch("/api/portal/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json();
    if (!res.ok) setError(out.error || "Action failed.");
    else load();
    return res.ok;
  };

  const filteredDocs = (data?.documents || []).filter(
    (d) =>
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase()) ||
      d.project.projectCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PortalShell
      title="Module 7: Contract & Document Control Center"
      subtitle="Version-controlled drawings, proposals, contracts, expiry tracking, and 6-stage professional approval workflow"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-500" />
          <p>
            <strong>Signature & Drawing Governance:</strong> Only qualified professionals (`design:verify`) or the Founder can issue `APPROVED` construction drawings. Legally binding electronic signatures require an authorized e-sign provider integration and are never simulated.
          </p>
        </div>

        {error && <div className="rounded border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">{error}</div>}

        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await postAction({ action: "CREATE_DOCUMENT", ...docForm, version: Number(docForm.version) })) {
                setDocForm((f) => ({ ...f, title: "", fileUrl: "", expiryDate: "" }));
              }
            }}
            className="card space-y-3"
          >
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <FileText className="h-4 w-4 text-gold-500" /> Index Controlled Document / Drawing
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select className="input-field text-xs" value={docForm.projectId} onChange={(e) => setDocForm({ ...docForm, projectId: e.target.value })}>
                {(data?.projects || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
                ))}
              </select>
              <select className="input-field text-xs" value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}>
                {["DRAWING", "PROPOSAL", "BOQ", "CONTRACT", "INVOICE", "INSPECTION", "COMPLIANCE", "SITE_REPORT", "HANDOVER"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <input required className="input-field text-xs" placeholder="Document / Drawing Title (e.g., Canopy Structural Layout Rev 1)" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} />
            <div className="grid grid-cols-3 gap-2">
              <input required className="input-field text-xs col-span-2" placeholder="Document Reference / Storage URL" value={docForm.fileUrl} onChange={(e) => setDocForm({ ...docForm, fileUrl: e.target.value })} />
              <input required type="number" min="1" className="input-field text-xs" placeholder="Ver" value={docForm.version} onChange={(e) => setDocForm({ ...docForm, version: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <input type="date" className="input-field text-xs" value={docForm.expiryDate} onChange={(e) => setDocForm({ ...docForm, expiryDate: e.target.value })} />
              <button type="submit" className="btn-gold text-xs shrink-0">Index Document</button>
            </div>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await postAction({ action: "CREATE_CONTRACT", ...cntForm, contractValue: Number(cntForm.contractValue) })) {
                setCntForm((f) => ({ ...f, title: "", contractValue: "" }));
              }
            }}
            className="card space-y-3"
          >
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <FileCheck2 className="h-4 w-4 text-gold-500" /> Draft Project / Vendor Contract
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select className="input-field text-xs" value={cntForm.projectId} onChange={(e) => setCntForm({ ...cntForm, projectId: e.target.value })}>
                {(data?.projects || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.projectCode}</option>
                ))}
              </select>
              <select className="input-field text-xs" value={cntForm.partyType} onChange={(e) => setCntForm({ ...cntForm, partyType: e.target.value })}>
                <option value="CUSTOMER">CUSTOMER</option>
                <option value="VENDOR">VENDOR</option>
                <option value="CONTRACTOR">CONTRACTOR</option>
              </select>
            </div>
            <input required className="input-field text-xs" placeholder="Contract Title" value={cntForm.title} onChange={(e) => setCntForm({ ...cntForm, title: e.target.value })} />
            <input required type="number" className="input-field text-xs" placeholder="Contract Value (INR)" value={cntForm.contractValue} onChange={(e) => setCntForm({ ...cntForm, contractValue: e.target.value })} />
            <button type="submit" className="btn-primary text-xs w-full">Submit Contract for Founder Approval</button>
          </form>
        </div>

        {/* Controlled Documents Table */}
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold">Document & Drawing Registry ({filteredDocs.length})</h2>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input className="input-field py-1.5 text-xs w-60" placeholder="Search documents..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          {filteredDocs.length === 0 ? (
            <p className="text-xs text-slate-500">No documents indexed yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {filteredDocs.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-charcoal-800">
                  <div>
                    <span className="font-mono text-gold-500">{d.project.projectCode}</span> · <strong>{d.title}</strong> (v{d.version})
                    <div className="text-slate-500">{d.category} · Ref: {d.fileUrl} {d.expiryDate ? `· Expires: ${new Date(d.expiryDate).toLocaleDateString()}` : ""}</div>
                  </div>
                  <select
                    className="input-field w-44 py-1 text-[11px]"
                    value={d.approvalStatus}
                    onChange={(e) => postAction({ action: "UPDATE_DOC_APPROVAL", documentId: d.id, approvalStatus: e.target.value })}
                  >
                    {["DRAFT", "INTERNAL_REVIEW", "PROFESSIONAL_REVIEW", "CUSTOMER_REVIEW", "APPROVED", "SUPERSEDED"].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contracts List */}
        <div className="card space-y-3">
          <h2 className="font-display text-base font-bold">Contracts Ledger ({data?.contracts?.length ?? 0})</h2>
          {(data?.contracts || []).length === 0 ? (
            <p className="text-xs text-slate-500">No contracts drafted yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {data!.contracts.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-charcoal-800">
                  <div>
                    <span className="font-mono font-bold text-gold-500">{c.contractCode}</span> · {c.title} ({c.partyType})
                    <div className="text-slate-500">Project: {c.project.projectCode} · Value: ₹{c.contractValue.toLocaleString("en-IN")}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-200 px-2 py-0.5 font-semibold dark:bg-navy-800">{c.status}</span>
                    {c.status !== "ACTIVE" && (
                      <button onClick={() => postAction({ action: "APPROVE_CONTRACT", contractId: c.id })} className="btn-gold py-1 px-2.5 text-[11px]">
                        Founder Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
