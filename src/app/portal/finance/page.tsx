"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PortalShell } from "@/components/portal/PortalShell";

interface InvoiceRow {
  id: string;
  invoiceNo: string;
  totalAmount: number;
  status: string;
  issuedAt: string;
  project: { projectCode: string; name: string };
  payments: Array<{ id: string; amount: number; method: string; referenceNo: string }>;
}

interface ExpenseRow {
  id: string;
  category: string;
  description: string;
  amount: number;
  status: string;
  incurredAt: string;
  project: { projectCode: string; name: string };
}

interface ProjectBudget {
  id: string;
  projectCode: string;
  name: string;
  budget: number;
  spent: number;
}

export default function FinancePortalPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [projects, setProjects] = useState<ProjectBudget[]>([]);
  const [invForm, setInvForm] = useState({ projectId: "", amount: "", taxAmount: "" });
  const [payForm, setPayForm] = useState({ invoiceId: "", amount: "", method: "BANK_TRANSFER", referenceNo: "" });
  const [expForm, setExpForm] = useState({ projectId: "", category: "SITE_CIVIL", description: "", amount: "" });

  const load = useCallback(() => {
    fetch("/api/portal/finance")
      .then((r) => r.json())
      .then((d) => {
        setInvoices(d.invoices || []);
        setExpenses(d.expenses || []);
        const projs: ProjectBudget[] = d.projects || [];
        setProjects(projs);
        if (projs.length && !invForm.projectId) {
          setInvForm((f) => ({ ...f, projectId: projs[0].id }));
          setExpForm((f) => ({ ...f, projectId: projs[0].id }));
        }
      });
  }, [invForm.projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const createInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_INVOICE",
        projectId: invForm.projectId,
        amount: Number(invForm.amount),
        taxAmount: Number(invForm.taxAmount) || 0,
      }),
    });
    if (res.ok) {
      setInvForm((f) => ({ ...f, amount: "", taxAmount: "" }));
      load();
    }
  };

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RECORD_PAYMENT",
        invoiceId: payForm.invoiceId,
        amount: Number(payForm.amount),
        method: payForm.method,
        referenceNo: payForm.referenceNo,
      }),
    });
    if (res.ok) {
      setPayForm({ invoiceId: "", amount: "", method: "BANK_TRANSFER", referenceNo: "" });
      load();
    }
  };

  const createExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_EXPENSE",
        projectId: expForm.projectId,
        category: expForm.category,
        description: expForm.description,
        amount: Number(expForm.amount),
      }),
    });
    if (res.ok) {
      setExpForm((f) => ({ ...f, description: "", amount: "" }));
      load();
    }
  };

  return (
    <PortalShell
      title="Finance & Accounting ERP"
      subtitle="Project budget vs actual tracking, auditable invoices, and verified payment recording (generated invoices are never treated as proof of payment)"
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={createInvoice} className="card space-y-3">
            <h2 className="font-display text-base font-bold">Issue Customer Invoice</h2>
            <select className="input-field text-xs" value={invForm.projectId} onChange={(e) => setInvForm({ ...invForm, projectId: e.target.value })}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" className="input-field text-xs" placeholder="Base Amount (INR)" value={invForm.amount} onChange={(e) => setInvForm({ ...invForm, amount: e.target.value })} />
              <input type="number" className="input-field text-xs" placeholder="Tax / GST (INR)" value={invForm.taxAmount} onChange={(e) => setInvForm({ ...invForm, taxAmount: e.target.value })} />
            </div>
            <button type="submit" className="btn-gold text-xs w-full">Create Auditable Invoice</button>
          </form>

          <form onSubmit={recordPayment} className="card space-y-3">
            <h2 className="font-display text-base font-bold">Record Confirmed Payment</h2>
            <select required className="input-field text-xs" value={payForm.invoiceId} onChange={(e) => setPayForm({ ...payForm, invoiceId: e.target.value })}>
              <option value="">Select Invoice...</option>
              {invoices.map((i) => (
                <option key={i.id} value={i.id}>{i.invoiceNo} — ₹{i.totalAmount.toLocaleString("en-IN")} ({i.status})</option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input required type="number" className="input-field text-xs" placeholder="Amount" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
              <select className="input-field text-xs" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                {["BANK_TRANSFER", "NEFT_RTGS", "CHEQUE", "UPI"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input required className="input-field text-xs" placeholder="UTR / Ref No." value={payForm.referenceNo} onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary text-xs w-full">Record Payment Against Invoice</button>
          </form>
        </div>

        <div className="card space-y-3">
          <h2 className="font-display text-base font-bold">Invoices & Payment Ledger</h2>
          {invoices.length === 0 ? (
            <p className="text-xs text-slate-500">No invoices issued yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-charcoal-800">
                  <tr>
                    <th className="py-2">Invoice No</th>
                    <th className="py-2">Project</th>
                    <th className="py-2">Total (INR)</th>
                    <th className="py-2">Paid (INR)</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-charcoal-800">
                  {invoices.map((inv) => {
                    const paid = inv.payments.reduce((s, p) => s + p.amount, 0);
                    return (
                      <tr key={inv.id}>
                        <td className="py-2.5 font-mono text-gold-500">{inv.invoiceNo}</td>
                        <td className="py-2.5">{inv.project.projectCode} — {inv.project.name}</td>
                        <td className="py-2.5">₹{inv.totalAmount.toLocaleString("en-IN")}</td>
                        <td className="py-2.5">₹{paid.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 font-semibold">{inv.status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Project Expense Recording & Budget vs Actual */}
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={createExpense} className="card space-y-3 h-fit">
            <h2 className="font-display text-base font-bold">Record Project Expense</h2>
            <div className="grid grid-cols-2 gap-2">
              <select className="input-field text-xs" value={expForm.projectId} onChange={(e) => setExpForm({ ...expForm, projectId: e.target.value })}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.projectCode}</option>
                ))}
              </select>
              <input required className="input-field text-xs" placeholder="Category (e.g., SITE_CIVIL)" value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input required className="input-field text-xs col-span-2" placeholder="Expense Description" value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} />
              <input required type="number" className="input-field text-xs" placeholder="Amount (INR)" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} />
            </div>
            <button type="submit" className="btn-gold text-xs w-full">Log Project Expense</button>
          </form>

          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Budget vs Actual & Expense Ledger</h2>
            <div className="space-y-2 text-xs">
              {projects.map((p) => (
                <div key={p.id} className="flex justify-between rounded border border-slate-200 p-2 dark:border-charcoal-800">
                  <span><strong className="text-gold-500">{p.projectCode}</strong> · Budget: ₹{p.budget.toLocaleString("en-IN")}</span>
                  <span>Actual Spent: <strong>₹{p.spent.toLocaleString("en-IN")}</strong></span>
                </div>
              ))}
              {expenses.map((ex) => (
                <div key={ex.id} className="flex justify-between rounded border border-slate-200 p-2 dark:border-charcoal-800 text-[11px]">
                  <span>{ex.project.projectCode} · {ex.category}: {ex.description}</span>
                  <span className="font-semibold text-amber-500">₹{ex.amount.toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
