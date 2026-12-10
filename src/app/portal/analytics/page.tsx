"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Download, Printer } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface AnalyticsData {
  summary: {
    totalProjects: number;
    sampleProjects: number;
    totalEnquiries: number;
    convertedLeads: number;
    leadConversionPct: number;
    totalBudget: number;
    totalSpent: number;
    totalInvoiced: number;
    totalCollected: number;
    totalExpenses: number;
    siteReportsCount: number;
    vacantDepartments: number;
    totalDepartments: number;
  };
  byCategory: Record<string, number>;
  enquiriesBySource?: Record<string, number>;
  vendorBreakdown: { pending: number; verified: number; rejected: number };
  complianceBreakdown: { required: number; verified: number; expired: number };
  projectPerformance: Array<{
    projectCode: string;
    name: string;
    category: string;
    budget: number;
    spent: number;
    progressPct: number;
    status: string;
    isSample: boolean;
  }>;
}

export default function AnalyticsBiPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/portal/analytics")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ["ProjectCode", "Name", "Category", "BudgetINR", "SpentINR", "LifecycleProgressPct", "Status", "IsSample"],
      ...data.projectPerformance.map((p) => [
        p.projectCode,
        `"${p.name.replace(/"/g, '""')}"`,
        p.category,
        String(p.budget),
        String(p.spent),
        String(p.progressPct),
        p.status,
        String(p.isSample),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ankesh-infrastructure-bi-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const s = data?.summary;

  return (
    <PortalShell
      title="Module 1: Enterprise Business Intelligence"
      subtitle="Live analytics derived strictly from ERP database records with CSV & PDF report export"
    >
      <div className="space-y-6">
        <div className="no-print flex justify-end gap-2">
          <button onClick={exportCsv} className="btn-secondary text-xs">
            <Download className="h-3.5 w-3.5" /> Export CSV (Excel)
          </button>
          <button onClick={() => window.print()} className="btn-gold text-xs">
            <Printer className="h-3.5 w-3.5" /> Print / PDF Report
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card">
            <div className="text-xs text-slate-500">Lead Conversion Rate</div>
            <div className="mt-1 font-display text-2xl font-bold">{s?.leadConversionPct ?? 0}%</div>
            <div className="text-[11px] text-slate-500">{s?.convertedLeads ?? 0} of {s?.totalEnquiries ?? 0} enquiries converted</div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Portfolio Budget vs Spent</div>
            <div className="mt-1 font-display text-2xl font-bold">₹{(s?.totalBudget ?? 0).toLocaleString("en-IN")}</div>
            <div className="text-[11px] text-gold-500">Spent: ₹{(s?.totalSpent ?? 0).toLocaleString("en-IN")}</div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Revenue Invoiced vs Collected</div>
            <div className="mt-1 font-display text-2xl font-bold">₹{(s?.totalCollected ?? 0).toLocaleString("en-IN")}</div>
            <div className="text-[11px] text-slate-500">Invoiced: ₹{(s?.totalInvoiced ?? 0).toLocaleString("en-IN")}</div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-500">Department Staffing</div>
            <div className="mt-1 font-display text-2xl font-bold">
              {(s?.totalDepartments ?? 12) - (s?.vacantDepartments ?? 12)}/{s?.totalDepartments ?? 12}
            </div>
            <div className="text-[11px] text-amber-500">{s?.vacantDepartments ?? 0} department head(s) vacant</div>
          </div>
        </div>

        {/* Category & Vendor/Compliance Breakdown */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card space-y-3">
            <div className="flex items-center gap-2 font-display text-sm font-bold">
              <BarChart3 className="h-4 w-4 text-gold-500" /> Projects by Sector
            </div>
            <div className="space-y-2 text-xs">
              {Object.entries(data?.byCategory || {}).map(([cat, count]) => (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between">
                    <span>{cat}</span>
                    <span className="font-bold">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-navy-800">
                    <div
                      className="h-2 rounded-full bg-gold-500"
                      style={{ width: `${Math.min(100, (count / Math.max(1, s?.totalProjects || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card space-y-2 text-xs">
            <div className="font-display text-sm font-bold">Vendor Qualification Health</div>
            <div className="flex justify-between pt-2"><span>Verified Partners</span><span className="font-bold text-emerald-500">{data?.vendorBreakdown.verified ?? 0}</span></div>
            <div className="flex justify-between"><span>Pending Verification</span><span className="font-bold text-amber-500">{data?.vendorBreakdown.pending ?? 0}</span></div>
            <div className="flex justify-between"><span>Rejected</span><span className="font-bold text-red-500">{data?.vendorBreakdown.rejected ?? 0}</span></div>
          </div>

          <div className="card space-y-2 text-xs">
            <div className="font-display text-sm font-bold">Compliance &amp; Lead Attribution</div>
            <div className="flex justify-between pt-2"><span>Verified Records</span><span className="font-bold text-emerald-500">{data?.complianceBreakdown.verified ?? 0}</span></div>
            <div className="flex justify-between"><span>Required / Open</span><span className="font-bold text-amber-500">{data?.complianceBreakdown.required ?? 0}</span></div>
            <div className="flex justify-between"><span>Expired</span><span className="font-bold text-red-500">{data?.complianceBreakdown.expired ?? 0}</span></div>
            <div className="border-t border-slate-200 pt-2 dark:border-charcoal-800">
              <div className="font-semibold text-gold-500 mb-1">Lead Sources (UTM / Funnel)</div>
              {Object.entries(data?.enquiriesBySource || {}).length === 0 ? (
                <div className="text-slate-500">No enquiries recorded yet.</div>
              ) : (
                Object.entries(data?.enquiriesBySource || {}).map(([src, cnt]) => (
                  <div key={src} className="flex justify-between">
                    <span className="truncate max-w-[160px]">{src}</span>
                    <span className="font-bold">{cnt}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Project Lifecycle Progress Bars */}
        <div className="card space-y-3">
          <h2 className="font-display text-base font-bold">Project Lifecycle Progress & Budget Utilization</h2>
          <div className="space-y-3 text-xs">
            {(data?.projectPerformance || []).map((p) => (
              <div key={p.projectCode} className="space-y-1 rounded-lg border border-slate-200 p-3 dark:border-charcoal-800">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-gold-500">{p.projectCode}</span> · {p.name}
                    {p.isSample && <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-500">SAMPLE</span>}
                  </div>
                  <div className="font-semibold">{p.progressPct}% (21-stage engine)</div>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-navy-800">
                  <div className="h-2 rounded-full bg-gold-500" style={{ width: `${p.progressPct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
