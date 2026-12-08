"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface Phase {
  id: string;
  stageNumber: number;
  name: string;
  status: string;
  approvalStatus: string;
  budget: number;
  deadline: string | null;
  comments: string | null;
  department: { name: string; code: string } | null;
  assignedUser: { name: string } | null;
}

interface TaskRow {
  id: string;
  title: string;
  priority: string;
  status: string;
  dueDate: string | null;
  assignee: { name: string } | null;
}

interface RiskRow {
  id: string;
  title: string;
  severity: string;
  mitigation: string | null;
  status: string;
}

interface ProjectDetail {
  id: string;
  projectCode: string;
  name: string;
  category: string;
  location: string;
  budget: number;
  spent: number;
  currentStageNum: number;
  currentPhaseName: string;
  status: string;
  isSample: boolean;
  phases: Phase[];
  tasks: TaskRow[];
  risks: RiskRow[];
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tab, setTab] = useState<"STAGES" | "TIMELINE" | "TASKS" | "RISKS">("STAGES");
  const [editingPhase, setEditingPhase] = useState<string | null>(null);
  const [statusVal, setStatusVal] = useState("IN_PROGRESS");
  const [approvalVal, setApprovalVal] = useState("PENDING");
  const [commentVal, setCommentVal] = useState("");
  const [taskForm, setTaskForm] = useState({ title: "", priority: "MEDIUM", dueDate: "" });
  const [riskForm, setRiskForm] = useState({ title: "", severity: "MEDIUM", mitigation: "" });

  const load = useCallback(() => {
    fetch(`/api/portal/projects/${params.id}`)
      .then((r) => r.json())
      .then((d) => setProject(d.project || null));
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const savePhase = async (phaseId: string) => {
    await fetch(`/api/portal/projects/${params.id}/phases`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phaseId,
        status: statusVal,
        approvalStatus: approvalVal,
        comments: commentVal,
      }),
    });
    setEditingPhase(null);
    load();
  };

  const postTaskAction = async (payload: Record<string, unknown>) => {
    const res = await fetch(`/api/portal/projects/${params.id}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) load();
    return res.ok;
  };

  if (!project) {
    return (
      <PortalShell title="Project Lifecycle">
        <div className="card text-xs text-slate-500">Loading project lifecycle...</div>
      </PortalShell>
    );
  }

  const completedCount = project.phases.filter((ph) => ph.status === "COMPLETED" || ph.status === "APPROVED").length;

  return (
    <PortalShell
      title={`${project.projectCode} — ${project.name}`}
      subtitle={`${project.category} · ${project.location} · ${completedCount}/21 Stages Completed`}
    >
      <div className="space-y-4">
        <div className="card flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs space-y-1">
            <div>Active Stage: <strong className="text-gold-500">Stage {project.currentStageNum} — {project.currentPhaseName}</strong></div>
            <div>Budget: ₹{project.budget.toLocaleString("en-IN")} · Recorded Spent: ₹{project.spent.toLocaleString("en-IN")}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["STAGES", "TIMELINE", "TASKS", "RISKS"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === t ? "bg-gold-500 text-navy-950" : "bg-slate-200 dark:bg-navy-800"
                }`}
              >
                {t === "STAGES"
                  ? "21 Lifecycle Stages"
                  : t === "TIMELINE"
                  ? "Gantt Timeline"
                  : t === "TASKS"
                  ? `Tasks (${project.tasks?.length ?? 0})`
                  : `Risks (${project.risks?.length ?? 0})`}
              </button>
            ))}
          </div>
        </div>

        {tab === "TIMELINE" && (
          <div className="card space-y-3 overflow-x-auto">
            <h2 className="font-display text-sm font-bold">21-Stage Sequential Gantt Timeline</h2>
            <div className="min-w-[680px] space-y-1.5 text-xs">
              {project.phases.map((ph) => {
                const pctLeft = ((ph.stageNumber - 1) / 21) * 100;
                const barWidth = Math.max(4.76, 100 / 21);
                const barColor =
                  ph.status === "COMPLETED" || ph.status === "APPROVED"
                    ? "bg-emerald-500"
                    : ph.status === "IN_PROGRESS"
                    ? "bg-gold-500"
                    : ph.status === "BLOCKED"
                    ? "bg-red-500"
                    : "bg-slate-500/60";
                return (
                  <div key={ph.id} className="grid grid-cols-12 items-center gap-2">
                    <div className="col-span-4 truncate font-medium">
                      <span className="font-mono text-gold-500 mr-1.5">{String(ph.stageNumber).padStart(2, "0")}</span>
                      {ph.name}
                    </div>
                    <div className="col-span-6 relative h-4 rounded bg-slate-200 dark:bg-navy-900">
                      <div
                        className={`absolute top-0.5 bottom-0.5 rounded ${barColor}`}
                        style={{ left: `${pctLeft}%`, width: `${barWidth}%` }}
                        title={`${ph.name}: ${ph.status}`}
                      />
                    </div>
                    <div className="col-span-2 text-right text-[10px] text-slate-500">
                      {ph.department?.code || "—"} · {ph.status}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "STAGES" && (
          <div className="space-y-2.5">
            {project.phases.map((ph) => {
              const isOverdue = ph.deadline && new Date(ph.deadline) < new Date() && ph.status !== "COMPLETED";
              return (
                <div key={ph.id} className="card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-400">
                        {ph.stageNumber}
                      </span>
                      <div>
                        <div className="font-semibold text-sm flex items-center gap-2">
                          {ph.name}
                          {ph.status === "COMPLETED" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                          {ph.status === "IN_PROGRESS" && <Clock className="h-4 w-4 text-gold-500" />}
                          {isOverdue && (
                            <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] text-red-500">
                              <AlertTriangle className="h-3 w-3" /> OVERDUE
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Dept: {ph.department?.name || "Unassigned"} · Owner: {ph.assignedUser?.name || "Unassigned"} · Approval: {ph.approvalStatus}
                        </div>
                        {ph.comments && <div className="mt-1 text-xs text-slate-400">{ph.comments}</div>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-200 px-2 py-1 text-[11px] font-semibold dark:bg-navy-800">
                        {ph.status}
                      </span>
                      <button
                        onClick={() => {
                          setEditingPhase(editingPhase === ph.id ? null : ph.id);
                          setStatusVal(ph.status);
                          setApprovalVal(ph.approvalStatus);
                          setCommentVal(ph.comments || "");
                        }}
                        className="btn-secondary py-1 px-2.5 text-xs"
                      >
                        Update Stage
                      </button>
                    </div>
                  </div>

                  {editingPhase === ph.id && (
                    <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3 sm:grid-cols-4 dark:border-charcoal-800">
                      <select className="input-field text-xs" value={statusVal} onChange={(e) => setStatusVal(e.target.value)}>
                        {["PENDING", "IN_PROGRESS", "REVIEW", "APPROVED", "COMPLETED", "BLOCKED"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <select className="input-field text-xs" value={approvalVal} onChange={(e) => setApprovalVal(e.target.value)}>
                        {["NOT_REQUIRED", "PENDING", "APPROVED", "REJECTED"].map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                      <input
                        className="input-field text-xs"
                        placeholder="Stage comments..."
                        value={commentVal}
                        onChange={(e) => setCommentVal(e.target.value)}
                      />
                      <button onClick={() => savePhase(ph.id)} className="btn-gold text-xs">
                        Save Stage Update
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "TASKS" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (await postTaskAction({ action: "CREATE_TASK", ...taskForm })) {
                  setTaskForm({ title: "", priority: "MEDIUM", dueDate: "" });
                }
              }}
              className="card grid gap-2 sm:grid-cols-4"
            >
              <input required className="input-field text-xs sm:col-span-2" placeholder="New Project Task..." value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
              <select className="input-field text-xs" value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <button type="submit" className="btn-gold text-xs">Add Task</button>
            </form>

            <div className="grid gap-3 md:grid-cols-4">
              {(["TODO", "IN_PROGRESS", "REVIEW", "DONE"] as const).map((col) => (
                <div key={col} className="card space-y-2 p-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-gold-500">{col}</div>
                  {(project.tasks || [])
                    .filter((t) => t.status === col)
                    .map((t) => (
                      <div key={t.id} className="rounded border border-slate-200 p-2.5 text-xs dark:border-charcoal-800 space-y-1.5">
                        <div className="font-semibold">{t.title}</div>
                        <div className="text-[10px] text-slate-500">Priority: {t.priority}</div>
                        <select
                          className="input-field py-0.5 text-[10px]"
                          value={t.status}
                          onChange={(e) => postTaskAction({ action: "UPDATE_TASK_STATUS", taskId: t.id, status: e.target.value })}
                        >
                          {["TODO", "IN_PROGRESS", "REVIEW", "DONE", "BLOCKED"].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "RISKS" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (await postTaskAction({ action: "CREATE_RISK", ...riskForm })) {
                  setRiskForm({ title: "", severity: "MEDIUM", mitigation: "" });
                }
              }}
              className="card grid gap-2 sm:grid-cols-4"
            >
              <input required className="input-field text-xs" placeholder="Risk Title" value={riskForm.title} onChange={(e) => setRiskForm({ ...riskForm, title: e.target.value })} />
              <select className="input-field text-xs" value={riskForm.severity} onChange={(e) => setRiskForm({ ...riskForm, severity: e.target.value })}>
                {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input className="input-field text-xs" placeholder="Mitigation Plan" value={riskForm.mitigation} onChange={(e) => setRiskForm({ ...riskForm, mitigation: e.target.value })} />
              <button type="submit" className="btn-gold text-xs">Log Risk</button>
            </form>

            <div className="space-y-2">
              {(project.risks || []).map((r) => (
                <div key={r.id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                  <div>
                    <span className="font-bold text-amber-500">[{r.severity}]</span> <strong>{r.title}</strong>
                    {r.mitigation && <div className="text-slate-500 mt-0.5">Mitigation: {r.mitigation}</div>}
                  </div>
                  <select
                    className="input-field w-36 py-1 text-xs"
                    value={r.status}
                    onChange={(e) => postTaskAction({ action: "UPDATE_RISK_STATUS", riskId: r.id, status: e.target.value })}
                  >
                    {["OPEN", "MITIGATING", "CLOSED"].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
