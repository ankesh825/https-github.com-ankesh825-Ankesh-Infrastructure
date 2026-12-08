"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Printer, Plus, ShieldAlert } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface BoqItem {
  id: string;
  category: string;
  itemCode: string;
  description: string;
  unit: string;
  quantity: number;
  unitRate: number;
  rateSource: string;
  rateDate: string;
  isVerified: boolean;
}

interface Estimate {
  id: string;
  estimateCode: string;
  title: string;
  overheadPct: number;
  contingencyPct: number;
  taxPct: number;
  profitMarginPct: number;
  notes: string | null;
  isSample: boolean;
  items: BoqItem[];
  totals: {
    directSubtotal: number;
    overheadAmount: number;
    contingencyAmount: number;
    profitAmount: number;
    taxAmount: number;
    grandTotal: number;
    unverifiedCount: number;
  };
}

export default function BoqPage() {
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [selectedEstId, setSelectedEstId] = useState<string>("");
  const [newEstTitle, setNewEstTitle] = useState("");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editRateForm, setEditRateForm] = useState({ quantity: "", unitRate: "", rateSource: "", isVerified: true });
  const [itemForm, setItemForm] = useState({
    category: "MATERIAL",
    itemCode: "",
    description: "",
    unit: "Sq.Ft",
    quantity: "",
    unitRate: "",
    rateSource: "Admin Verified Schedule",
    isVerified: false,
  });

  const load = useCallback(() => {
    fetch("/api/portal/boq")
      .then((r) => r.json())
      .then((d) => {
        const list: Estimate[] = d.estimates || [];
        setEstimates(list);
        if (list.length > 0 && !selectedEstId) setSelectedEstId(list[0].id);
      });
  }, [selectedEstId]);

  useEffect(() => {
    load();
  }, [load]);

  const activeEst = estimates.find((e) => e.id === selectedEstId) || estimates[0];

  const createEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEstTitle.trim()) return;
    const res = await fetch("/api/portal/boq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_ESTIMATE", title: newEstTitle }),
    });
    if (res.ok) {
      setNewEstTitle("");
      load();
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEst) return;
    const res = await fetch("/api/portal/boq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ADD_ITEM",
        estimateId: activeEst.id,
        ...itemForm,
        quantity: Number(itemForm.quantity),
        unitRate: Number(itemForm.unitRate),
      }),
    });
    if (res.ok) {
      setItemForm({
        category: "MATERIAL",
        itemCode: "",
        description: "",
        unit: "Sq.Ft",
        quantity: "",
        unitRate: "",
        rateSource: "Admin Verified Schedule",
        isVerified: false,
      });
      load();
    }
  };

  const saveEditedRate = async (itemId: string) => {
    const res = await fetch("/api/portal/boq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "UPDATE_ITEM_RATE",
        itemId,
        quantity: Number(editRateForm.quantity),
        unitRate: Number(editRateForm.unitRate),
        rateSource: editRateForm.rateSource,
        isVerified: editRateForm.isVerified,
      }),
    });
    if (res.ok) {
      setEditingItemId(null);
      load();
    }
  };

  return (
    <PortalShell
      title="BOQ, Estimation & Quotation Engine"
      subtitle="Transparent quantity takeoffs with explicit rate-source attribution, date stamps, and verification status"
    >
      <div className="space-y-6">
        <div className="no-print grid gap-4 md:grid-cols-2">
          <form onSubmit={createEstimate} className="card flex gap-2 items-center">
            <input
              required
              className="input-field text-xs"
              placeholder="New BOQ Estimate Title..."
              value={newEstTitle}
              onChange={(e) => setNewEstTitle(e.target.value)}
            />
            <button type="submit" className="btn-gold shrink-0 text-xs">
              <Plus className="h-3.5 w-3.5" /> Create BOQ
            </button>
          </form>

          <div className="card flex items-center justify-between gap-3">
            <select
              className="input-field text-xs"
              value={activeEst?.id || ""}
              onChange={(e) => setSelectedEstId(e.target.value)}
            >
              {estimates.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.estimateCode} — {e.title}
                </option>
              ))}
            </select>
            <button onClick={() => window.print()} className="btn-secondary shrink-0 text-xs">
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
          </div>
        </div>

        {activeEst && (
          <div className="card space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4 dark:border-charcoal-800">
              <div>
                <div className="font-mono text-xs font-bold text-gold-500">{activeEst.estimateCode}</div>
                <h2 className="font-display text-lg font-bold">{activeEst.title}</h2>
                {activeEst.notes && <p className="mt-1 text-xs text-slate-500">{activeEst.notes}</p>}
              </div>
              {activeEst.totals.unverifiedCount > 0 && (
                <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-500">
                  <ShieldAlert className="h-4 w-4" />
                  <span>{activeEst.totals.unverifiedCount} Provisional / Unverified Rate(s)</span>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-charcoal-800">
                  <tr>
                    <th className="py-2">Code</th>
                    <th className="py-2">Category</th>
                    <th className="py-2">Description</th>
                    <th className="py-2">Qty / Unit</th>
                    <th className="py-2">Rate (INR)</th>
                    <th className="py-2">Amount (INR)</th>
                    <th className="py-2">Rate Source & Verification</th>
                    <th className="no-print py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-charcoal-800">
                  {activeEst.items.map((it) => (
                    <React.Fragment key={it.id}>
                      <tr>
                        <td className="py-2.5 font-mono">{it.itemCode}</td>
                        <td className="py-2.5">{it.category}</td>
                        <td className="py-2.5">{it.description}</td>
                        <td className="py-2.5">{it.quantity} {it.unit}</td>
                        <td className="py-2.5">₹{it.unitRate.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 font-semibold">₹{(it.quantity * it.unitRate).toLocaleString("en-IN")}</td>
                        <td className="py-2.5">
                          <span className={it.isVerified ? "text-emerald-500" : "text-amber-500"}>
                            {it.isVerified ? "VERIFIED" : "PROVISIONAL"}
                          </span>{" "}
                          · {it.rateSource} ({new Date(it.rateDate).toLocaleDateString()})
                        </td>
                        <td className="no-print py-2.5">
                          <button
                            onClick={() => {
                              setEditingItemId(editingItemId === it.id ? null : it.id);
                              setEditRateForm({
                                quantity: String(it.quantity),
                                unitRate: String(it.unitRate),
                                rateSource: it.rateSource,
                                isVerified: true,
                              });
                            }}
                            className="rounded bg-slate-200 px-2 py-1 text-[10px] font-semibold dark:bg-navy-800"
                          >
                            Edit / Verify
                          </button>
                        </td>
                      </tr>
                      {editingItemId === it.id && (
                        <tr className="no-print bg-slate-100/50 dark:bg-navy-900/50">
                          <td colSpan={8} className="p-2.5">
                            <div className="grid gap-2 sm:grid-cols-5 items-center">
                              <input type="number" step="0.01" className="input-field py-1 text-xs" value={editRateForm.quantity} onChange={(e) => setEditRateForm({ ...editRateForm, quantity: e.target.value })} placeholder="Qty" />
                              <input type="number" step="0.01" className="input-field py-1 text-xs" value={editRateForm.unitRate} onChange={(e) => setEditRateForm({ ...editRateForm, unitRate: e.target.value })} placeholder="Unit Rate" />
                              <input className="input-field py-1 text-xs" value={editRateForm.rateSource} onChange={(e) => setEditRateForm({ ...editRateForm, rateSource: e.target.value })} placeholder="Verified Source" />
                              <label className="flex items-center gap-1.5 text-xs">
                                <input type="checkbox" checked={editRateForm.isVerified} onChange={(e) => setEditRateForm({ ...editRateForm, isVerified: e.target.checked })} />
                                Verified
                              </label>
                              <button onClick={() => saveEditedRate(it.id)} className="btn-gold py-1 text-xs">Save Rate</button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-2 border-t border-slate-200 pt-4 text-xs sm:ml-auto sm:max-w-sm dark:border-charcoal-800">
              <div className="flex justify-between"><span>Direct Subtotal:</span><span>₹{activeEst.totals.directSubtotal.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Overheads ({activeEst.overheadPct}%):</span><span>₹{activeEst.totals.overheadAmount.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Contingency ({activeEst.contingencyPct}%):</span><span>₹{activeEst.totals.contingencyAmount.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Profit Margin ({activeEst.profitMarginPct}%):</span><span>₹{activeEst.totals.profitAmount.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>GST / Tax ({activeEst.taxPct}%):</span><span>₹{activeEst.totals.taxAmount.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-sm font-bold text-gold-500 dark:border-charcoal-800">
                <span>Estimated Grand Total:</span>
                <span>₹{activeEst.totals.grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Add BOQ Line Item */}
            <form onSubmit={addItem} className="no-print border-t border-slate-200 pt-4 grid gap-2 sm:grid-cols-4 dark:border-charcoal-800">
              <select className="input-field text-xs" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}>
                {["MATERIAL", "LABOUR", "EQUIPMENT", "TRANSPORT", "CONTRACTOR"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input required className="input-field text-xs" placeholder="Item Code" value={itemForm.itemCode} onChange={(e) => setItemForm({ ...itemForm, itemCode: e.target.value })} />
              <input required className="input-field text-xs sm:col-span-2" placeholder="Description" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
              <input required className="input-field text-xs" placeholder="Unit (Sq.Ft/MT/Nos)" value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} />
              <input required type="number" step="0.01" className="input-field text-xs" placeholder="Quantity" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} />
              <input required type="number" step="0.01" className="input-field text-xs" placeholder="Unit Rate (INR)" value={itemForm.unitRate} onChange={(e) => setItemForm({ ...itemForm, unitRate: e.target.value })} />
              <input required className="input-field text-xs" placeholder="Rate Source" value={itemForm.rateSource} onChange={(e) => setItemForm({ ...itemForm, rateSource: e.target.value })} />
              <label className="flex items-center gap-2 text-xs sm:col-span-2">
                <input type="checkbox" checked={itemForm.isVerified} onChange={(e) => setItemForm({ ...itemForm, isVerified: e.target.checked })} />
                <span>Mark Rate as Admin-Verified</span>
              </label>
              <button type="submit" className="btn-gold text-xs sm:col-span-2">Add BOQ Item</button>
            </form>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
