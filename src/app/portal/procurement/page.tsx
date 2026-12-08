"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Package, ShoppingCart } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface ProcurementData {
  purchaseRequests: Array<{ id: string; prCode: string; itemSummary: string; quantity: number; unit: string; status: string; project: { projectCode: string; name: string } }>;
  quotations: Array<{ id: string; quoteCode: string; subject: string; amount: number; status: string; vendor: { companyName: string } }>;
  purchaseOrders: Array<{ id: string; poCode: string; itemsJson: string; total: number; status: string; project: { projectCode: string }; vendor: { companyName: string } }>;
  inventoryItems: Array<{ id: string; sku: string; name: string; category: string; unit: string; stockQty: number; minLevel: number; warehouse: string }>;
  verifiedVendors: Array<{ id: string; companyName: string; vendorType: string }>;
  projects: Array<{ id: string; projectCode: string; name: string }>;
}

export default function ProcurementPortalPage() {
  const [data, setData] = useState<ProcurementData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [prForm, setPrForm] = useState({ projectId: "", itemSummary: "", quantity: "", unit: "MT" });
  const [poForm, setPoForm] = useState({ projectId: "", vendorId: "", itemsSummary: "", total: "" });
  const [invForm, setInvForm] = useState({ sku: "", name: "", category: "STEEL", unit: "MT", stockQty: "0", minLevel: "5", warehouse: "Central Warehouse" });

  const load = useCallback(() => {
    fetch("/api/portal/procurement")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.projects?.length) {
          setPrForm((f) => ({ ...f, projectId: f.projectId || d.projects[0].id }));
          setPoForm((f) => ({ ...f, projectId: f.projectId || d.projects[0].id }));
        }
        if (d.verifiedVendors?.length) {
          setPoForm((f) => ({ ...f, vendorId: f.vendorId || d.verifiedVendors[0].id }));
        }
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitAction = async (payload: Record<string, unknown>) => {
    setError(null);
    const res = await fetch("/api/portal/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json();
    if (!res.ok) setError(out.error || "Operation failed.");
    else load();
    return res.ok;
  };

  return (
    <PortalShell
      title="Procurement, Purchase Orders & Inventory ERP"
      subtitle="RFQs, verified vendor purchase orders, supplier quotation comparison, and warehouse stock ledger"
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Create PR / RFQ */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await submitAction({ action: "CREATE_PR", ...prForm, quantity: Number(prForm.quantity) })) {
                setPrForm((f) => ({ ...f, itemSummary: "", quantity: "" }));
              }
            }}
            className="card space-y-3"
          >
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <ShoppingCart className="h-4 w-4 text-gold-500" /> Create Purchase Request (RFQ)
            </div>
            <select className="input-field text-xs" value={prForm.projectId} onChange={(e) => setPrForm({ ...prForm, projectId: e.target.value })}>
              {(data?.projects || []).map((p) => (
                <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input required className="input-field text-xs col-span-2" placeholder="Material / Scope Summary" value={prForm.itemSummary} onChange={(e) => setPrForm({ ...prForm, itemSummary: e.target.value })} />
              <input required type="number" step="0.01" className="input-field text-xs" placeholder="Qty" value={prForm.quantity} onChange={(e) => setPrForm({ ...prForm, quantity: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <input required className="input-field text-xs w-32" placeholder="Unit" value={prForm.unit} onChange={(e) => setPrForm({ ...prForm, unit: e.target.value })} />
              <button type="submit" className="btn-gold text-xs flex-1">Broadcast PR to Verified RFQ Queue</button>
            </div>
          </form>

          {/* Issue PO (Only Verified Vendors) */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await submitAction({ action: "CREATE_PO", ...poForm, total: Number(poForm.total) })) {
                setPoForm((f) => ({ ...f, itemsSummary: "", total: "" }));
              }
            }}
            className="card space-y-3"
          >
            <div className="font-display text-base font-bold">Issue Purchase Order (Verified Vendors Only)</div>
            <div className="grid grid-cols-2 gap-2">
              <select className="input-field text-xs" value={poForm.projectId} onChange={(e) => setPoForm({ ...poForm, projectId: e.target.value })}>
                {(data?.projects || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.projectCode}</option>
                ))}
              </select>
              <select required className="input-field text-xs" value={poForm.vendorId} onChange={(e) => setPoForm({ ...poForm, vendorId: e.target.value })}>
                <option value="">Select Verified Vendor...</option>
                {(data?.verifiedVendors || []).map((v) => (
                  <option key={v.id} value={v.id}>{v.companyName}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input required className="input-field text-xs col-span-2" placeholder="PO Item Summary" value={poForm.itemsSummary} onChange={(e) => setPoForm({ ...poForm, itemsSummary: e.target.value })} />
              <input required type="number" className="input-field text-xs" placeholder="Total (INR)" value={poForm.total} onChange={(e) => setPoForm({ ...poForm, total: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary text-xs w-full">Issue Auditable Purchase Order</button>
          </form>
        </div>

        {/* Supplier Quotations Comparison */}
        <div className="card space-y-3">
          <h2 className="font-display text-base font-bold">Vendor Quotations Comparison</h2>
          {(data?.quotations || []).length === 0 ? (
            <p className="text-xs text-slate-500">No vendor quotations submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-charcoal-800">
                  <tr>
                    <th className="py-2">Code</th>
                    <th className="py-2">Vendor</th>
                    <th className="py-2">Subject</th>
                    <th className="py-2">Amount (INR)</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-charcoal-800">
                  {data!.quotations.map((q) => (
                    <tr key={q.id}>
                      <td className="py-2 font-mono text-gold-500">{q.quoteCode}</td>
                      <td className="py-2">{q.vendor.companyName}</td>
                      <td className="py-2">{q.subject}</td>
                      <td className="py-2 font-semibold">₹{q.amount.toLocaleString("en-IN")}</td>
                      <td className="py-2">{q.status}</td>
                      <td className="py-2 flex gap-1">
                        <button onClick={() => submitAction({ action: "UPDATE_QUOTATION_STATUS", quotationId: q.id, status: "SHORTLISTED" })} className="rounded bg-slate-200 px-2 py-0.5 dark:bg-navy-800">Shortlist</button>
                        <button onClick={() => submitAction({ action: "UPDATE_QUOTATION_STATUS", quotationId: q.id, status: "ACCEPTED" })} className="rounded bg-emerald-600 px-2 py-0.5 text-white">Accept</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Purchase Orders */}
        <div className="card space-y-3">
          <h2 className="font-display text-base font-bold">Active Purchase Orders</h2>
          {(data?.purchaseOrders || []).length === 0 ? (
            <p className="text-xs text-slate-500">No purchase orders issued yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {data!.purchaseOrders.map((po) => (
                <div key={po.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-charcoal-800">
                  <div>
                    <span className="font-mono font-bold text-gold-500">{po.poCode}</span> · {po.vendor.companyName} · {po.project.projectCode}
                    <div className="text-slate-500 mt-0.5">Total: ₹{po.total.toLocaleString("en-IN")}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-200 px-2 py-0.5 font-semibold dark:bg-navy-800">{po.status}</span>
                    {po.status !== "CLOSED" && (
                      <button onClick={() => submitAction({ action: "UPDATE_PO_STATUS", poId: po.id, status: "CLOSED" })} className="btn-secondary py-1 px-2 text-[11px]">
                        Close PO
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Warehouse Inventory Register */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Package className="h-4 w-4 text-gold-500" /> Stock Register & Warehouse Inventory
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await submitAction({ action: "ADD_INVENTORY_ITEM", ...invForm, stockQty: Number(invForm.stockQty), minLevel: Number(invForm.minLevel) })) {
                setInvForm({ sku: "", name: "", category: "STEEL", unit: "MT", stockQty: "0", minLevel: "5", warehouse: "Central Warehouse" });
              }
            }}
            className="grid gap-2 sm:grid-cols-6"
          >
            <input required className="input-field text-xs" placeholder="SKU" value={invForm.sku} onChange={(e) => setInvForm({ ...invForm, sku: e.target.value })} />
            <input required className="input-field text-xs sm:col-span-2" placeholder="Material Name" value={invForm.name} onChange={(e) => setInvForm({ ...invForm, name: e.target.value })} />
            <input required className="input-field text-xs" placeholder="Unit" value={invForm.unit} onChange={(e) => setInvForm({ ...invForm, unit: e.target.value })} />
            <input required type="number" className="input-field text-xs" placeholder="Initial Qty" value={invForm.stockQty} onChange={(e) => setInvForm({ ...invForm, stockQty: e.target.value })} />
            <button type="submit" className="btn-gold text-xs">Add Stock Item</button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.inventoryItems || []).map((item) => (
              <div key={item.id} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-charcoal-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-gold-500">{item.sku}</span>
                  {item.stockQty <= item.minLevel && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-500">
                      <AlertTriangle className="h-3 w-3" /> LOW STOCK
                    </span>
                  )}
                </div>
                <div className="font-semibold">{item.name}</div>
                <div className="text-slate-500">{item.warehouse} · On Hand: <strong>{item.stockQty} {item.unit}</strong></div>
                <div className="flex gap-2">
                  <button onClick={() => submitAction({ action: "INVENTORY_TX", inventoryItemId: item.id, txType: "IN", quantity: 1 })} className="btn-secondary py-1 px-2 text-[11px] flex-1">+1 Receipt</button>
                  <button onClick={() => submitAction({ action: "INVENTORY_TX", inventoryItemId: item.id, txType: "OUT", quantity: 1 })} className="btn-secondary py-1 px-2 text-[11px] flex-1">-1 Issue</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
