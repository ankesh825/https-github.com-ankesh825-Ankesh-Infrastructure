"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookMarked, CheckCircle2 } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface Article {
  id: string;
  code: string;
  title: string;
  category: string;
  department: string;
  content: string;
  status: string;
  updatedAt: string;
}

export default function KnowledgeSopPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [form, setForm] = useState({ title: "", category: "SOP", department: "Project Management", content: "" });
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/knowledge")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const createDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/portal/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_ARTICLE", ...form }),
    });
    const d = await res.json();
    if (!res.ok) setError(d.error || "Failed to save draft.");
    else {
      setForm({ title: "", category: "SOP", department: "Project Management", content: "" });
      load();
    }
  };

  const approve = async (articleId: string) => {
    const res = await fetch("/api/portal/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "APPROVE_ARTICLE", articleId }),
    });
    const d = await res.json();
    if (!res.ok) setError(d.error || "Approval failed.");
    else load();
  };

  return (
    <PortalShell
      title="Module 18: Knowledge & SOP Management Center"
      subtitle="Department SOPs, safety & quality manuals, and checklists — only approved documents publish as official company SOPs"
    >
      <div className="space-y-6">
        <form onSubmit={createDraft} className="card space-y-3">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <BookMarked className="h-4 w-4 text-gold-500" /> Draft New SOP / Manual / Checklist
          </div>
          {error && <div className="text-xs text-red-500">{error}</div>}
          <div className="grid gap-2 sm:grid-cols-3">
            <input required className="input-field text-xs" placeholder="SOP Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <select className="input-field text-xs" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {["SOP", "CHECKLIST", "QUALITY_MANUAL", "SAFETY_MANUAL", "ENGINEERING_REF", "POLICY"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input required className="input-field text-xs" placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <textarea required rows={3} className="input-field text-xs" placeholder="Standard operating procedure steps..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <button type="submit" className="btn-gold text-xs">Save as Draft (Pending Approval)</button>
        </form>

        <div className="space-y-3">
          {articles.map((a) => (
            <div key={a.id} className="card space-y-2 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-gold-500">{a.code}</span> · <strong>{a.title}</strong>
                  <div className="text-slate-500">{a.category} · {a.department}</div>
                </div>
                <div className="flex items-center gap-2">
                  {a.status === "APPROVED" ? (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2.5 py-1 font-bold text-emerald-500">
                      <CheckCircle2 className="h-3.5 w-3.5" /> OFFICIAL APPROVED SOP
                    </span>
                  ) : (
                    <>
                      <span className="rounded bg-amber-500/15 px-2 py-1 font-bold text-amber-500">DRAFT</span>
                      <button onClick={() => approve(a.id)} className="btn-gold py-1 px-2.5 text-[11px]">
                        Approve & Publish
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">{a.content}</p>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
