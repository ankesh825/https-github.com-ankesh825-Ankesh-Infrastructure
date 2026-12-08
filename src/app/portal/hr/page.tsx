"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CalendarClock, Download, UserPlus, Users } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface HrData {
  employees: Array<{
    id: string;
    employeeCode: string;
    designation: string;
    employmentStatus: string;
    salaryMonthly: number | null;
    user: { id: string; name: string; email: string; userRoles: Array<{ role: { code: string } }> };
    department: { code: string; name: string } | null;
  }>;
  departments: Array<{ id: string; code: string; name: string }>;
  roles: Array<{ code: string; name: string }>;
  attendanceLogs: Array<{ id: string; workDate: string; status: string; notes: string | null; employee: { employeeCode: string; user: { name: string } } }>;
  leaveRequests: Array<{ id: string; leaveType: string; startDate: string; endDate: string; reason: string; status: string; employee: { employeeCode: string; user: { name: string } } }>;
}

export default function HrPortalPage() {
  const [data, setData] = useState<HrData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    designation: "",
    departmentId: "",
    roleCode: "PROJECT_MANAGER",
    salaryMonthly: "",
  });
  const [attForm, setAttForm] = useState({ employeeId: "", status: "PRESENT", notes: "" });
  const [leaveForm, setLeaveForm] = useState({ employeeId: "", leaveType: "CASUAL", startDate: "", endDate: "", reason: "" });

  const load = useCallback(() => {
    fetch("/api/portal/hr")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.employees?.length) {
          setAttForm((f) => ({ ...f, employeeId: f.employeeId || d.employees[0].id }));
          setLeaveForm((f) => ({ ...f, employeeId: f.employeeId || d.employees[0].id }));
        }
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/portal/hr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        salaryMonthly: form.salaryMonthly ? Number(form.salaryMonthly) : undefined,
      }),
    });
    const out = await res.json();
    if (!res.ok) setError(out.error || "Onboarding failed.");
    else {
      setForm({ name: "", email: "", phone: "", password: "", designation: "", departmentId: "", roleCode: "PROJECT_MANAGER", salaryMonthly: "" });
      load();
    }
  };

  const updateStatus = async (employeeId: string, employmentStatus: string) => {
    await fetch("/api/portal/hr", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId, employmentStatus }),
    });
    load();
  };

  const postHrAction = async (payload: Record<string, unknown>) => {
    setError(null);
    const res = await fetch("/api/portal/hr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json();
    if (!res.ok) setError(out.error || "HR action failed.");
    else load();
    return res.ok;
  };

  return (
    <PortalShell
      title="HR, Employee ERP, Attendance & Payroll Register"
      subtitle="Role-restricted onboarding, attendance logs, leave approvals, and monthly payroll register"
    >
      <div className="space-y-6">
        <form onSubmit={onboard} className="card space-y-3">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <UserPlus className="h-4 w-4 text-gold-500" /> Onboard Employee & Assign RBAC Role
          </div>
          {error && <div className="text-xs text-red-500">{error}</div>}
          <div className="grid gap-2 sm:grid-cols-4">
            <input required className="input-field text-xs" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required type="email" className="input-field text-xs" placeholder="Work Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input required minLength={8} type="password" className="input-field text-xs" placeholder="Initial Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <input required className="input-field text-xs" placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            <select className="input-field text-xs" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">Select Department...</option>
              {(data?.departments || []).map((d) => (
                <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
              ))}
            </select>
            <select className="input-field text-xs" value={form.roleCode} onChange={(e) => setForm({ ...form, roleCode: e.target.value })}>
              {(data?.roles || []).map((r) => (
                <option key={r.code} value={r.code}>{r.name}</option>
              ))}
            </select>
            <input type="number" className="input-field text-xs" placeholder="Monthly Compensation (INR)" value={form.salaryMonthly} onChange={(e) => setForm({ ...form, salaryMonthly: e.target.value })} />
            <button type="submit" className="btn-gold text-xs">Onboard Staff Member</button>
          </div>
        </form>

        <div className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <Users className="h-4 w-4 text-gold-500" /> Active Employee Directory ({data?.employees?.length ?? 0})
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span>
                Active Monthly Payroll Register:{" "}
                <strong className="text-gold-500">
                  ₹
                  {(data?.employees || [])
                    .filter((e) => e.employmentStatus === "ACTIVE")
                    .reduce((s, e) => s + (e.salaryMonthly ?? 0), 0)
                    .toLocaleString("en-IN")}
                </strong>
              </span>
              {(data?.employees || []).length > 0 && (
                <button
                  onClick={() => {
                    const rows = [
                      ["EmployeeCode", "Name", "Designation", "Department", "Status", "MonthlyCompensationINR"],
                      ...(data?.employees || []).map((e) => [
                        e.employeeCode,
                        `"${e.user.name}"`,
                        `"${e.designation}"`,
                        `"${e.department?.name || "Unassigned"}"`,
                        e.employmentStatus,
                        String(e.salaryMonthly ?? 0),
                      ]),
                    ];
                    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "ankesh-payroll-register.csv";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="btn-secondary py-1 px-2.5 text-[11px]"
                >
                  <Download className="h-3 w-3" /> Export Payroll CSV
                </button>
              )}
            </div>
          </div>

          {(data?.employees || []).length === 0 ? (
            <p className="text-xs text-slate-500">No employees onboarded yet. Department seats remain vacant until staffed.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {data!.employees.map((emp) => (
                <div key={emp.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-charcoal-800">
                  <div>
                    <span className="font-mono font-bold text-gold-500">{emp.employeeCode}</span> · <strong>{emp.user.name}</strong> ({emp.designation})
                    <div className="text-slate-500">
                      {emp.user.email} · Dept: {emp.department?.name || "Unassigned"} · Role: {emp.user.userRoles.map((ur) => ur.role.code).join(", ")}
                    </div>
                  </div>
                  <select className="input-field w-36 py-1 text-xs" value={emp.employmentStatus} onChange={(e) => updateStatus(emp.id, e.target.value)}>
                    {["ACTIVE", "ON_LEAVE", "RESIGNED"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Attendance & Leave Management */}
        {(data?.employees || []).length > 0 && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card space-y-3">
              <div className="flex items-center gap-2 font-display text-base font-bold">
                <CalendarClock className="h-4 w-4 text-gold-500" /> Attendance Log
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await postHrAction({ action: "LOG_ATTENDANCE", ...attForm })) {
                    setAttForm((f) => ({ ...f, notes: "" }));
                  }
                }}
                className="grid gap-2 sm:grid-cols-3"
              >
                <select className="input-field text-xs" value={attForm.employeeId} onChange={(e) => setAttForm({ ...attForm, employeeId: e.target.value })}>
                  {data!.employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.user.name}</option>
                  ))}
                </select>
                <select className="input-field text-xs" value={attForm.status} onChange={(e) => setAttForm({ ...attForm, status: e.target.value })}>
                  {["PRESENT", "REMOTE", "HALF_DAY", "ABSENT"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button type="submit" className="btn-gold text-xs">Record Attendance</button>
              </form>
              <div className="space-y-1.5 text-xs max-h-48 overflow-y-auto">
                {(data?.attendanceLogs || []).map((log) => (
                  <div key={log.id} className="flex justify-between rounded border border-slate-200 p-2 dark:border-charcoal-800">
                    <span>{log.employee.user.name} ({log.employee.employeeCode})</span>
                    <span className="font-semibold text-gold-500">{log.status} · {new Date(log.workDate).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card space-y-3">
              <div className="font-display text-base font-bold">Leave Requests & Approvals</div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await postHrAction({ action: "CREATE_LEAVE", ...leaveForm })) {
                    setLeaveForm((f) => ({ ...f, startDate: "", endDate: "", reason: "" }));
                  }
                }}
                className="grid gap-2 sm:grid-cols-2"
              >
                <select className="input-field text-xs" value={leaveForm.employeeId} onChange={(e) => setLeaveForm({ ...leaveForm, employeeId: e.target.value })}>
                  {data!.employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.user.name}</option>
                  ))}
                </select>
                <select className="input-field text-xs" value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}>
                  {["CASUAL", "SICK", "EARNED"].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <input required type="date" className="input-field text-xs" value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} />
                <input required type="date" className="input-field text-xs" value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} />
                <input required className="input-field text-xs sm:col-span-2" placeholder="Leave Reason" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} />
                <button type="submit" className="btn-primary text-xs sm:col-span-2">Submit Leave Request</button>
              </form>
              <div className="space-y-1.5 text-xs max-h-48 overflow-y-auto">
                {(data?.leaveRequests || []).map((lr) => (
                  <div key={lr.id} className="flex items-center justify-between rounded border border-slate-200 p-2 dark:border-charcoal-800">
                    <div>
                      <strong>{lr.employee.user.name}</strong> ({lr.leaveType}) · {lr.status}
                      <div className="text-[10px] text-slate-500">{lr.reason}</div>
                    </div>
                    {lr.status === "PENDING" && (
                      <div className="flex gap-1">
                        <button onClick={() => postHrAction({ action: "UPDATE_LEAVE_STATUS", leaveId: lr.id, status: "APPROVED" })} className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] text-white">Approve</button>
                        <button onClick={() => postHrAction({ action: "UPDATE_LEAVE_STATUS", leaveId: lr.id, status: "REJECTED" })} className="rounded bg-red-600 px-2 py-0.5 text-[10px] text-white">Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
