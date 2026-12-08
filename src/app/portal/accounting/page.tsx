"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, Printer } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface AccountingData {
  accounts: Array<{ id: string; code: string; name: string; accountType: string; balance: number }>;
  entries: Array<{
    id: string;
    reference: string;
    description: string;
    debit: number;
    credit: number;
    entryDate: string;
    account: { code: string; name: string };
  }>;
  statements: {
    profitAndLoss: { totalRevenue: number; totalExpense: number; netProfit: number };
    balanceSheet: { totalAssets: number; totalLiabilities: number; totalEquityIncludingNetProfit: number };
  };
}

export default function AccountingGlPage() {
  const [data, setData] = useState<AccountingData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [journal, setJournal] = useState({
    reference: "",
    description: "",
    debitAccountId: "",
    creditAccountId: "",
    amount: "",
  });

  const load = useCallback(() => {
    fetch("/api/portal/accounting")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.accounts?.length >= 2) {
          setJournal((j) => ({
            ...j,
            debitAccountId: j.debitAccountId || d.accounts[0].id,
            creditAccountId: j.creditAccountId || d.accounts[1].id,
          }));
        }
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const postJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/portal/accounting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "POST_JOURNAL",
        ...journal,
        amount: Number(journal.amount),
      }),
    });
    const out = await res.json();
    if (!res.ok) setError(out.error || "Failed to post journal entry.");
    else {
      setJournal((j) => ({ ...j, reference: "", description: "", amount: "" }));
      load();
    }
  };

  const pl = data?.statements?.profitAndLoss;
  const bs = data?.statements?.balanceSheet;

  return (
    <PortalShell
      title="General Ledger, Double-Entry Journals & Financial Statements"
      subtitle="Balanced debit/credit ledger posting with live Profit & Loss and Balance Sheet computation"
    >
      <div className="space-y-6">
        <div className="no-print flex justify-end">
          <button onClick={() => window.print()} className="btn-gold text-xs">
            <Printer className="h-3.5 w-3.5" /> Print Financial Statements
          </button>
        </div>

        {/* Live P&L and Balance Sheet Summary */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-2 text-xs">
            <h2 className="font-display text-base font-bold">Profit & Loss Statement</h2>
            <div className="flex justify-between pt-2"><span>Total Revenue</span><span className="font-semibold">₹{(pl?.totalRevenue ?? 0).toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span>Total Direct & Operating Expenses</span><span className="font-semibold">₹{(pl?.totalExpense ?? 0).toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-gold-500 dark:border-charcoal-800">
              <span>Net Profit / (Loss)</span>
              <span>₹{(pl?.netProfit ?? 0).toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="card space-y-2 text-xs">
            <h2 className="font-display text-base font-bold">Balance Sheet Summary</h2>
            <div className="flex justify-between pt-2"><span>Total Assets</span><span className="font-semibold">₹{(bs?.totalAssets ?? 0).toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span>Total Liabilities</span><span className="font-semibold">₹{(bs?.totalLiabilities ?? 0).toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-gold-500 dark:border-charcoal-800">
              <span>Equity + Retained Net Profit</span>
              <span>₹{(bs?.totalEquityIncludingNetProfit ?? 0).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        {/* Post Balanced Journal Entry */}
        <form onSubmit={postJournal} className="no-print card space-y-3">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <BookOpen className="h-4 w-4 text-gold-500" /> Post Double-Entry Journal
          </div>
          {error && <div className="text-xs text-red-500">{error}</div>}
          <div className="grid gap-2 sm:grid-cols-5">
            <input required className="input-field text-xs" placeholder="Ref (e.g., JV-001)" value={journal.reference} onChange={(e) => setJournal({ ...journal, reference: e.target.value })} />
            <input required className="input-field text-xs sm:col-span-2" placeholder="Narration / Description" value={journal.description} onChange={(e) => setJournal({ ...journal, description: e.target.value })} />
            <input required type="number" step="0.01" className="input-field text-xs" placeholder="Amount (INR)" value={journal.amount} onChange={(e) => setJournal({ ...journal, amount: e.target.value })} />
            <button type="submit" className="btn-gold text-xs">Post Balanced Entry</button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Debit Account (Dr)</label>
              <select className="input-field text-xs" value={journal.debitAccountId} onChange={(e) => setJournal({ ...journal, debitAccountId: e.target.value })}>
                {(data?.accounts || []).map((a) => (
                  <option key={a.id} value={a.id}>{a.code} — {a.name} ({a.accountType})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Credit Account (Cr)</label>
              <select className="input-field text-xs" value={journal.creditAccountId} onChange={(e) => setJournal({ ...journal, creditAccountId: e.target.value })}>
                {(data?.accounts || []).map((a) => (
                  <option key={a.id} value={a.id}>{a.code} — {a.name} ({a.accountType})</option>
                ))}
              </select>
            </div>
          </div>
        </form>

        {/* Chart of Accounts & Journal Ledger */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Chart of Accounts</h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-charcoal-800">
                <tr><th className="py-2">Code</th><th className="py-2">Account</th><th className="py-2">Type</th><th className="py-2">Balance</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-charcoal-800">
                {(data?.accounts || []).map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 font-mono text-gold-500">{a.code}</td>
                    <td className="py-2">{a.name}</td>
                    <td className="py-2">{a.accountType}</td>
                    <td className="py-2 font-semibold">₹{a.balance.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">General Ledger Entries</h2>
            {(data?.entries || []).length === 0 ? (
              <p className="text-xs text-slate-500">No journal entries posted yet.</p>
            ) : (
              <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
                {data!.entries.map((e) => (
                  <div key={e.id} className="flex justify-between rounded border border-slate-200 p-2 dark:border-charcoal-800">
                    <div>
                      <span className="font-mono font-bold text-gold-500">{e.reference}</span> · {e.account.code} {e.account.name}
                      <div className="text-slate-500">{e.description}</div>
                    </div>
                    <div className="text-right font-mono">
                      {e.debit > 0 ? <span className="text-emerald-500">Dr ₹{e.debit.toLocaleString("en-IN")}</span> : <span className="text-sky-400">Cr ₹{e.credit.toLocaleString("en-IN")}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
