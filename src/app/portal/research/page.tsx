"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, ExternalLink, Globe, Loader2, ShieldAlert, X } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface ResearchTaskRow {
  id: string;
  title: string;
  category: string;
  status: string;
  discoveredCount: number;
  visitedCount: number;
  failedCount: number;
  duplicateCount: number;
  summaryReport: string | null;
  createdAt: string;
  sources: Array<{
    id: string;
    url: string;
    domain: string;
    httpStatus: number | null;
    robotsAllowed: boolean;
    fetchStatus: string;
    errorMessage: string | null;
    accessedAt: string;
  }>;
  records: Array<{
    id: string;
    companyOrSiteName: string;
    officialUrl: string;
    sourcePageUrl: string;
    extractedInfo: string;
    confidence: string;
    verificationStatus: string;
    accessedAt: string;
  }>;
}

export default function ResearchCommandCenterPage() {
  const [tasks, setTasks] = useState<ResearchTaskRow[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("PETROL_PUMP_INDUSTRY");
  const [urlsText, setUrlsText] = useState("https://arroyoengineering.in/services/fuel-station\nhttps://www.standardpetroindia.com/");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/research")
      .then((r) => r.json())
      .then((d) => setTasks(d.tasks || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setError(null);
    const urls = urlsText
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean);
    try {
      const res = await fetch("/api/portal/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, urls }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Research run failed.");
      else {
        setTitle("");
        load();
      }
    } finally {
      setRunning(false);
    }
  };

  const verifyRecord = async (recordId: string, verificationStatus: "APPROVED" | "REJECTED") => {
    await fetch("/api/portal/research", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recordId, verificationStatus }),
    });
    load();
  };

  return (
    <PortalShell
      title="Module 23: Autonomous AI Web Research Command Center"
      subtitle="Live public-web extraction with robots.txt enforcement, SSRF protection, deduplication, source citations, and Founder verification"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-xs">
          <ShieldAlert className="h-5 w-5 shrink-0 text-gold-500" />
          <p>
            <strong>AI Research Safety Policy:</strong> Checks <code>robots.txt</code> before fetching, blocks internal/private networks, never bypasses logins/CAPTCHAs/paywalls, treats extracted page content as untrusted data, and requires Founder approval before records are marked verified.
          </p>
        </div>

        <form onSubmit={startResearch} className="card space-y-3">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Globe className="h-5 w-5 text-gold-500" /> Launch Public Web Research Task
          </div>
          {error && <div className="text-xs text-red-500">{error}</div>}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              className="input-field text-xs"
              placeholder="Research Objective (e.g., Petrol Pump Canopy Contractors Benchmark)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <select className="input-field text-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
              {["PETROL_PUMP_INDUSTRY", "ARCHITECTURE_FIRMS", "SUPPLIERS", "GOVERNMENT_GUIDELINES", "COMPETITORS", "BIM_TECH"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Public Target URLs (one per line, max 10)</label>
            <textarea
              required
              rows={3}
              className="input-field font-mono text-xs"
              value={urlsText}
              onChange={(e) => setUrlsText(e.target.value)}
            />
          </div>
          <button type="submit" disabled={running} className="btn-gold text-xs">
            {running && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {running ? "Fetching & Extracting Public Sources..." : "Execute Public Web Research"}
          </button>
        </form>

        <div className="space-y-4">
          {tasks.map((task) => (
            <div key={task.id} className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-charcoal-800">
                <div>
                  <h2 className="font-display text-base font-bold">{task.title}</h2>
                  <div className="text-xs text-slate-500">
                    {task.category} · Discovered: {task.discoveredCount} · Visited: {task.visitedCount} · Duplicates: {task.duplicateCount} · Failed/Blocked: {task.failedCount}
                  </div>
                </div>
                <span className="rounded bg-gold-500/15 px-2.5 py-1 text-xs font-bold text-gold-500">
                  {task.status}
                </span>
              </div>

              {task.summaryReport && <p className="text-xs text-slate-500">{task.summaryReport}</p>}

              {task.records.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Extracted Records (Requires Human Verification)
                  </h3>
                  {task.records.map((rec) => {
                    let parsedInfo: { metaDescription?: string; headings?: string[]; publicEmailsFound?: string[] } = {};
                    try {
                      parsedInfo = JSON.parse(rec.extractedInfo);
                    } catch {}
                    return (
                      <div key={rec.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-bold">{rec.companyOrSiteName}</div>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] dark:bg-navy-800">
                              Confidence: {rec.confidence}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                rec.verificationStatus === "APPROVED"
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : rec.verificationStatus === "REJECTED"
                                  ? "bg-red-500/15 text-red-500"
                                  : "bg-amber-500/15 text-amber-500"
                              }`}
                            >
                              {rec.verificationStatus}
                            </span>
                          </div>
                        </div>
                        <a
                          href={rec.sourcePageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-gold-500 hover:underline"
                        >
                          Source: {rec.sourcePageUrl} <ExternalLink className="h-3 w-3" />
                        </a>
                        <div className="text-[11px] text-slate-500">
                          Accessed: {new Date(rec.accessedAt).toLocaleString()}
                        </div>
                        {parsedInfo.metaDescription && <p className="text-slate-400">{parsedInfo.metaDescription}</p>}
                        {rec.verificationStatus === "PENDING_VERIFICATION" && (
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => verifyRecord(rec.id, "APPROVED")}
                              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] text-white"
                            >
                              <Check className="h-3 w-3" /> Approve Record
                            </button>
                            <button
                              onClick={() => verifyRecord(rec.id, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-[11px] text-white"
                            >
                              <X className="h-3 w-3" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {task.sources.length > 0 && (
                <div className="text-[11px] text-slate-500 space-y-1">
                  <div className="font-semibold">URL Fetch Log:</div>
                  {task.sources.map((s) => (
                    <div key={s.id}>
                      [{s.fetchStatus}{s.httpStatus ? ` ${s.httpStatus}` : ""}] {s.url} {s.errorMessage ? `— ${s.errorMessage}` : ""}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
