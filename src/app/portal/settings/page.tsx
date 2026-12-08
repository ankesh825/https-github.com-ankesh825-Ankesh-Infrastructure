"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Database, Download, KeyRound, ShieldCheck } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface AuditEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
  user: { name: string; email: string } | null;
}

export default function SettingsAndAuditPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [diagnostics, setDiagnostics] = useState<{
    usersCount: number;
    projectsCount: number;
    enquiriesCount: number;
    vendorsCount: number;
    auditLogsCount: number;
    failedLogins24h: number;
  } | null>(null);
  const [saved, setSaved] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/public/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}));
    fetch("/api/portal/audit-logs")
      .then((r) => (r.ok ? r.json() : { logs: [] }))
      .then((d) => setLogs(d.logs || []));
    fetch("/api/portal/backup")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.diagnostics) setDiagnostics(d.diagnostics);
      });
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/public/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    if (res.ok) setSaved(true);
  };

  const rotatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwForm),
    });
    const out = await res.json();
    if (res.ok) {
      setPwForm({ currentPassword: "", newPassword: "" });
      setPwMsg("Password updated & audit logged.");
    } else {
      setPwMsg(out.error || "Unable to update password.");
    }
  };

  return (
    <PortalShell
      title="Administration, Company Settings & Audit Logs"
      subtitle="Founder-only control over public company details and immutable security audit history"
    >
      <div className="space-y-6">
        <form onSubmit={saveSettings} className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Public Website Corporate Settings</h2>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                <CheckCircle2 className="h-4 w-4" /> Saved & Audit Logged
              </span>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(settings).map(([key, val]) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-mono text-slate-500">{key}</label>
                <input
                  className="input-field text-xs"
                  value={val}
                  onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <button type="submit" className="btn-gold text-xs">
            Save Corporate Settings
          </button>
        </form>

        {/* Security Monitoring & Database Backup */}
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-gold-500" />
              <h2 className="font-display text-base font-bold">Security Monitoring & Database Backup</h2>
            </div>
            <a href="/api/portal/backup?download=1" className="btn-gold py-1.5 px-3 text-xs">
              <Download className="h-3.5 w-3.5" /> Download Encrypted-Safe JSON Snapshot
            </a>
          </div>
          {diagnostics && (
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
              <div className="rounded bg-slate-100 p-2.5 dark:bg-navy-900">Users: <strong>{diagnostics.usersCount}</strong></div>
              <div className="rounded bg-slate-100 p-2.5 dark:bg-navy-900">Projects: <strong>{diagnostics.projectsCount}</strong></div>
              <div className="rounded bg-slate-100 p-2.5 dark:bg-navy-900">Enquiries: <strong>{diagnostics.enquiriesCount}</strong></div>
              <div className="rounded bg-slate-100 p-2.5 dark:bg-navy-900">Vendors: <strong>{diagnostics.vendorsCount}</strong></div>
              <div className="rounded bg-slate-100 p-2.5 dark:bg-navy-900">Audit Logs: <strong>{diagnostics.auditLogsCount}</strong></div>
              <div className="rounded bg-slate-100 p-2.5 dark:bg-navy-900 text-amber-500">
                Failed Logins (24h): <strong>{diagnostics.failedLogins24h}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Founder Password Rotation */}
        <form onSubmit={rotatePassword} className="card space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-gold-500" />
            <h2 className="font-display text-base font-bold">Rotate Founder Account Password</h2>
          </div>
          {pwMsg && <div className="text-xs text-gold-500">{pwMsg}</div>}
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              required
              type="password"
              className="input-field text-xs"
              placeholder="Current Password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            />
            <input
              required
              minLength={10}
              type="password"
              className="input-field text-xs"
              placeholder="New Password (min 10 chars)"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            />
            <button type="submit" className="btn-primary text-xs">Update Password</button>
          </div>
        </form>

        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-500" />
            <h2 className="font-display text-base font-bold">Security & Operational Audit Trail</h2>
          </div>
          <div className="max-h-96 overflow-y-auto overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-charcoal-800">
                <tr>
                  <th className="py-2">Timestamp</th>
                  <th className="py-2">Actor</th>
                  <th className="py-2">Action</th>
                  <th className="py-2">Entity</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-charcoal-800">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 whitespace-nowrap text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                    <td className="py-2">{l.user?.email || "Public / System"}</td>
                    <td className="py-2 font-mono font-semibold text-gold-500">{l.action}</td>
                    <td className="py-2">{l.entityType}</td>
                    <td className="py-2 max-w-xs truncate font-mono text-[11px] text-slate-400">{l.details || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
