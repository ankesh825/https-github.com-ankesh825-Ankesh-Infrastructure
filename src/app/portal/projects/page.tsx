"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FolderKanban } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { PROJECT_CATEGORIES } from "@/lib/constants";

interface ProjectRow {
  id: string;
  projectCode: string;
  name: string;
  category: string;
  location: string;
  budget: number;
  currentStageNum: number;
  currentPhaseName: string;
  status: string;
  isSample: boolean;
}

export default function ProjectsListPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [form, setForm] = useState({
    name: "",
    category: "PETROL_PUMP",
    location: "",
    budget: "",
    description: "",
  });
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    fetch("/api/portal/projects")
      .then((r) => r.json())
      .then((d) => setProjects(d.projects || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/portal/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          budget: Number(form.budget) || 0,
        }),
      });
      if (res.ok) {
        setForm({ name: "", category: "PETROL_PUMP", location: "", budget: "", description: "" });
        load();
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <PortalShell
      title="21-Stage Project Lifecycle ERP"
      subtitle="Every created project initializes all 21 structured lifecycle stages across company departments"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="card space-y-3 h-fit">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Plus className="h-4 w-4 text-gold-500" /> Create New Project
          </div>
          <input
            required
            className="input-field text-xs"
            placeholder="Project Title"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            className="input-field text-xs"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <input
            required
            className="input-field text-xs"
            placeholder="Location (City, State)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <input
            type="number"
            min="0"
            className="input-field text-xs"
            placeholder="Planned Budget (INR)"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
          />
          <textarea
            rows={3}
            className="input-field text-xs"
            placeholder="Scope summary..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button type="submit" disabled={creating} className="btn-gold w-full text-xs">
            Initialize 21-Stage Project
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/portal/projects/${p.id}`}
              className="card flex flex-wrap items-center justify-between gap-4 hover:border-gold-500/60 transition"
            >
              <div>
                <div className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4 text-gold-500" />
                  <span className="font-mono text-xs font-bold text-gold-500">{p.projectCode}</span>
                  {p.isSample && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
                      SAMPLE TEMPLATE
                    </span>
                  )}
                </div>
                <div className="mt-1 font-display text-base font-bold">{p.name}</div>
                <div className="text-xs text-slate-500">
                  {p.category} · {p.location} · Budget: ₹{p.budget.toLocaleString("en-IN")}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold text-gold-500">
                  Stage {p.currentStageNum}/21: {p.currentPhaseName}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">Status: {p.status}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
