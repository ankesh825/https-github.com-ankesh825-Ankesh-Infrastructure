"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  Building,
  Check,
  FolderKanban,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { MODULE_STATUS_MATRIX } from "@/lib/constants";

interface OverviewData {
  metrics: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    sampleProjectsCount: number;
    enquiriesCount: number;
    newEnquiriesCount: number;
    pendingVendorsCount: number;
    vacantDepartmentsCount: number;
    totalInvoiced: number;
    totalCollected: number;
    outstandingReceivables: number;
    complianceAlerts: number;
    researchPendingCount: number;
  };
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
  departments: Array<{
    id: string;
    code: string;
    name: string;
    isVacant: boolean;
    headUser: { id: string; name: string; email: string } | null;
    _count: { employees: number };
  }>;
}

interface EnquiryItem {
  id: string;
  referenceCode: string;
  contactName: string;
  contactEmail: string;
  category: string;
  location: string | null;
  estimatedBudget: number | null;
  source?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  landingPage?: string | null;
  status: string;
  createdAt: string;
}

interface VendorItem {
  id: string;
  companyName: string;
  vendorType: string;
  serviceCategories: string;
  verificationStatus: string;
  city: string | null;
}

export default function FounderDashboardPage() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [candidateUsers, setCandidateUsers] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadAll = useCallback(async () => {
    const [ovRes, enqRes, venRes, deptRes] = await Promise.all([
      fetch("/api/portal/overview"),
      fetch("/api/portal/enquiries"),
      fetch("/api/portal/vendors"),
      fetch("/api/portal/departments"),
    ]);
    if (ovRes.ok) setOverview(await ovRes.json());
    if (enqRes.ok) setEnquiries((await enqRes.json()).enquiries || []);
    if (venRes.ok) setVendors((await venRes.json()).vendors || []);
    if (deptRes.ok) setCandidateUsers((await deptRes.json()).candidateUsers || []);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleEnquiryAction = async (enquiryId: string, action: "QUALIFY" | "CONVERT_TO_PROJECT" | "CLOSE") => {
    await fetch("/api/portal/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enquiryId, action }),
    });
    loadAll();
  };

  const handleVendorDecision = async (vendorId: string, verificationStatus: "VERIFIED" | "REJECTED") => {
    await fetch("/api/portal/vendors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendorId, verificationStatus }),
    });
    loadAll();
  };

  const handleDeptAssign = async (departmentId: string, headUserId: string) => {
    await fetch("/api/portal/departments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ departmentId, headUserId: headUserId || null }),
    });
    loadAll();
  };

  const askAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/portal/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      const data = await res.json();
      setAiReply(data.reply || data.error);
    } finally {
      setAiLoading(false);
    }
  };

  const m = overview?.metrics;

  return (
    <PortalShell
      title="Founder & CEO Control Center"
      subtitle="Centralized company-wide governance across projects, CRM, departments, vendors, finance, compliance, and AI research"
    >
      <div className="space-y-6">
        {/* Live Critical Alerts Strip */}
        {m && (m.newEnquiriesCount > 0 || m.pendingVendorsCount > 0 || m.complianceAlerts > 0 || m.researchPendingCount > 0) && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-amber-500">
              <AlertTriangle className="h-4 w-4" /> Executive Action Queue:
            </span>
            {m.newEnquiriesCount > 0 && (
              <span className="rounded bg-navy-900 px-2 py-0.5 text-gold-400">{m.newEnquiriesCount} New Enquiry(s)</span>
            )}
            {m.pendingVendorsCount > 0 && (
              <span className="rounded bg-navy-900 px-2 py-0.5 text-gold-400">{m.pendingVendorsCount} Pending Vendor(s)</span>
            )}
            {m.complianceAlerts > 0 && (
              <Link href="/portal/compliance" className="rounded bg-navy-900 px-2 py-0.5 text-amber-400 hover:underline">
                {m.complianceAlerts} Compliance Item(s) →
              </Link>
            )}
            {m.researchPendingCount > 0 && (
              <Link href="/portal/research" className="rounded bg-navy-900 px-2 py-0.5 text-gold-400 hover:underline">
                {m.researchPendingCount} Research Record(s) Pending Verification →
              </Link>
            )}
          </div>
        )}

        {/* KPI Strip (Derived strictly from real DB counts) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card">
            <div className="text-xs text-slate-500">Projects (Live DB)</div>
            <div className="mt-1 font-display text-2xl font-bold">{m?.totalProjects ?? 0}</div>
            <div className="mt-1 text-[11px] text-slate-500">
              {m?.activeProjects ?? 0} active · {m?.sampleProjectsCount ?? 0} sample template(s)
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">CRM Enquiries</div>
            <div className="mt-1 font-display text-2xl font-bold">{m?.enquiriesCount ?? 0}</div>
            <div className="mt-1 text-[11px] text-gold-500">{m?.newEnquiriesCount ?? 0} awaiting qualification</div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Pending Vendor Verifications</div>
            <div className="mt-1 font-display text-2xl font-bold">{m?.pendingVendorsCount ?? 0}</div>
            <div className="mt-1 text-[11px] text-slate-500">
              {m?.vacantDepartmentsCount ?? 0}/12 departments currently vacant
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Receivables & Compliance</div>
            <div className="mt-1 font-display text-2xl font-bold">
              ₹{(m?.outstandingReceivables ?? 0).toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11px] text-amber-500">
              {m?.complianceAlerts ?? 0} compliance item(s) requiring action
            </div>
          </div>
        </div>

        {/* Projects & Grounded AI Business Assistant */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-gold-500" />
                <h2 className="font-display text-base font-bold">Multi-Project Command View</h2>
              </div>
              <Link href="/portal/projects" className="text-xs font-semibold text-gold-500 hover:underline">
                Manage All Projects →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-charcoal-800">
                  <tr>
                    <th className="py-2">Code</th>
                    <th className="py-2">Project</th>
                    <th className="py-2">Stage (21)</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-charcoal-800">
                  {(overview?.projects || []).map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 font-mono text-gold-500">{p.projectCode}</td>
                      <td className="py-2.5 font-medium">
                        {p.name}{" "}
                        {p.isSample && (
                          <span className="ml-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-500">
                            SAMPLE
                          </span>
                        )}
                      </td>
                      <td className="py-2.5">
                        {p.currentStageNum}/21 · {p.currentPhaseName}
                      </td>
                      <td className="py-2.5">{p.status}</td>
                      <td className="py-2.5">
                        <Link href={`/portal/projects/${p.id}`} className="text-gold-500 hover:underline">
                          Lifecycle →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grounded AI Business Assistant */}
          <div className="card flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-gold-500" />
                <h2 className="font-display text-base font-bold">AI Business Assistant</h2>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Queries confirmed ERP records and distinguishes estimates. Never approves payments or signs contracts.
              </p>
              <form onSubmit={askAssistant} className="mt-3 flex gap-2">
                <input
                  className="input-field text-xs"
                  placeholder="Ask about project status, overdue stages, BOQ..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                />
                <button type="submit" disabled={aiLoading} className="btn-gold px-3">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
              {aiReply && (
                <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-[11px] leading-relaxed text-slate-800 dark:bg-navy-900 dark:text-slate-200">
                  {aiReply}
                </pre>
              )}
            </div>
          </div>
        </div>

        {/* CRM Enquiries & Vendor Approvals */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">CRM Enquiries & Quote Requests</h2>
            {enquiries.length === 0 ? (
              <p className="text-xs text-slate-500">No enquiries submitted yet. Submit one from /quote or /contact.</p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {enquiries.map((e) => (
                  <div key={e.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-gold-500">{e.referenceCode}</span>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold dark:bg-navy-800">
                        {e.status}
                      </span>
                    </div>
                    <div className="mt-1 font-semibold">
                      {e.contactName} ({e.category})
                    </div>
                    <div className="text-slate-500">{e.contactEmail} · {e.location || "Location TBD"}</div>
                    {(e.utmSource || e.source) && (
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[10px]">
                        <span className="rounded bg-navy-900 px-1.5 py-0.5 text-slate-300">
                          Source: {e.utmSource || e.source}
                        </span>
                        {e.utmCampaign && (
                          <span className="rounded bg-navy-900 px-1.5 py-0.5 text-gold-400">
                            Campaign: {e.utmCampaign}
                          </span>
                        )}
                        {e.landingPage && (
                          <span className="rounded bg-navy-900 px-1.5 py-0.5 text-slate-400">
                            Landing: {e.landingPage}
                          </span>
                        )}
                      </div>
                    )}
                    {e.status !== "CONVERTED" && e.status !== "CLOSED" && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          onClick={() => handleEnquiryAction(e.id, "QUALIFY")}
                          className="rounded bg-slate-200 px-2 py-1 text-[11px] hover:bg-slate-300 dark:bg-navy-800"
                        >
                          Qualify
                        </button>
                        <button
                          onClick={() => handleEnquiryAction(e.id, "CONVERT_TO_PROJECT")}
                          className="rounded bg-gold-500 px-2 py-1 text-[11px] font-semibold text-navy-950"
                        >
                          Convert to 21-Stage Project
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-gold-500" />
              <h2 className="font-display text-base font-bold">Vendor Verification Queue</h2>
            </div>
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {vendors.map((v) => (
                <div key={v.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{v.companyName}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        v.verificationStatus === "VERIFIED"
                          ? "bg-emerald-500/15 text-emerald-500"
                          : v.verificationStatus === "REJECTED"
                          ? "bg-red-500/15 text-red-500"
                          : "bg-amber-500/15 text-amber-500"
                      }`}
                    >
                      {v.verificationStatus}
                    </span>
                  </div>
                  <div className="mt-1 text-slate-500">
                    {v.vendorType} · {v.serviceCategories}
                  </div>
                  {v.verificationStatus !== "VERIFIED" && (
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleVendorDecision(v.id, "VERIFIED")}
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] text-white"
                      >
                        <Check className="h-3 w-3" /> Verify Vendor
                      </button>
                      <button
                        onClick={() => handleVendorDecision(v.id, "REJECTED")}
                        className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-[11px] text-white"
                      >
                        <X className="h-3 w-3" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 12 Department Governance */}
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <Building className="h-5 w-5 text-gold-500" />
            <h2 className="font-display text-base font-bold">12 Department Leadership Assignments</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(overview?.departments || []).map((d) => (
              <div key={d.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-gold-500">{d.code}</span>
                  <span className={`text-[10px] font-semibold ${d.isVacant ? "text-amber-500" : "text-emerald-500"}`}>
                    {d.isVacant ? "VACANT" : "ASSIGNED"}
                  </span>
                </div>
                <div className="font-semibold">{d.name}</div>
                <select
                  className="input-field py-1 text-[11px]"
                  value={d.headUser?.id || ""}
                  onChange={(e) => handleDeptAssign(d.id, e.target.value)}
                >
                  <option value="">— Vacant Position —</option>
                  {candidateUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Honest Platform Module Status Matrix */}
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-500" />
            <h2 className="font-display text-base font-bold">Platform Module Delivery Matrix (Transparent Status)</h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {MODULE_STATUS_MATRIX.map((mod) => (
              <div key={mod.module} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800">
                <div>
                  <div className="font-semibold">{mod.module}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{mod.notes}</div>
                </div>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${
                    mod.status === "ACTIVE"
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-amber-500/15 text-amber-500"
                  }`}
                >
                  {mod.status} ({mod.phase})
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span>Simulated operations are never disguised as completed real-world filings, bank approvals, or certified engineering sign-offs.</span>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
