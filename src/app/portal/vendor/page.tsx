"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldAlert, Truck } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface VendorProfile {
  id: string;
  companyName: string;
  vendorType: string;
  serviceCategories: string;
  gstNumber: string | null;
  city: string | null;
  state: string | null;
  verificationStatus: string;
}

interface VendorProcData {
  openRequests?: Array<{ id: string; prCode: string; itemSummary: string; quantity: number; unit: string; project: { projectCode: string; name: string } }>;
  myQuotations?: Array<{ id: string; quoteCode: string; subject: string; amount: number; status: string }>;
  myOrders?: Array<{ id: string; poCode: string; total: number; status: string; project: { projectCode: string; name: string } }>;
}

export default function VendorPortalPage() {
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [proc, setProc] = useState<VendorProcData>({});
  const [quoteForm, setQuoteForm] = useState({ subject: "", amount: "" });
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/vendors")
      .then((r) => r.json())
      .then((d) => setVendors(d.vendors || []));
    fetch("/api/portal/procurement")
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => setProc(d));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/portal/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SUBMIT_QUOTATION",
        subject: quoteForm.subject,
        amount: Number(quoteForm.amount),
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setQuoteForm({ subject: "", amount: "" });
      setMsg(`Quotation ${d.quotation.quoteCode} submitted.`);
      load();
    } else {
      setMsg(d.error || "Unable to submit quotation.");
    }
  };

  const markDelivered = async (poId: string) => {
    await fetch("/api/portal/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_PO_STATUS", poId, status: "DELIVERED" }),
    });
    load();
  };

  return (
    <PortalShell
      title="Vendor & Contractor Portal"
      subtitle="Business verification status, open RFQs, quotation submissions, and purchase orders"
    >
      <div className="space-y-6">
        {vendors.map((v) => (
          <div key={v.id} className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 text-gold-500" />
                <div>
                  <h2 className="font-display text-lg font-bold">{v.companyName}</h2>
                  <p className="text-xs text-slate-500">
                    {v.vendorType} · {v.serviceCategories}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  v.verificationStatus === "VERIFIED"
                    ? "bg-emerald-500/15 text-emerald-500"
                    : v.verificationStatus === "REJECTED"
                    ? "bg-red-500/15 text-red-500"
                    : "bg-amber-500/15 text-amber-500"
                }`}
              >
                Verification: {v.verificationStatus}
              </span>
            </div>

            {v.verificationStatus !== "VERIFIED" && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Your account is awaiting formal verification by the Founder or Procurement Manager before Purchase Orders can be awarded.</span>
              </div>
            )}

            <div className="text-xs text-slate-500">
              Location: {v.city || "—"}, {v.state || "—"} · GST: {v.gstNumber || "Not provided"}
            </div>
          </div>
        ))}

        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={submitQuote} className="card space-y-3">
            <h2 className="font-display text-base font-bold">Submit Commercial Quotation</h2>
            {msg && <div className="text-xs text-gold-500">{msg}</div>}
            <input
              required
              className="input-field text-xs"
              placeholder="Quotation Subject / PR Reference"
              value={quoteForm.subject}
              onChange={(e) => setQuoteForm({ ...quoteForm, subject: e.target.value })}
            />
            <input
              required
              type="number"
              className="input-field text-xs"
              placeholder="Quoted Total Amount (INR)"
              value={quoteForm.amount}
              onChange={(e) => setQuoteForm({ ...quoteForm, amount: e.target.value })}
            />
            <button type="submit" className="btn-gold text-xs w-full">Submit Quotation</button>
          </form>

          <div className="card space-y-3">
            <h2 className="font-display text-base font-bold">Open RFQs & Your Orders</h2>
            <div className="space-y-2 text-xs">
              {(proc.openRequests || []).map((r) => (
                <div key={r.id} className="rounded border border-slate-200 p-2 dark:border-charcoal-800">
                  <span className="font-mono text-gold-500">{r.prCode}</span> · {r.itemSummary} ({r.quantity} {r.unit})
                </div>
              ))}
              {(proc.myOrders || []).map((po) => (
                <div key={po.id} className="flex items-center justify-between rounded border border-slate-200 p-2 dark:border-charcoal-800">
                  <div>
                    <span className="font-mono text-gold-500">{po.poCode}</span> · ₹{po.total.toLocaleString("en-IN")} ({po.status})
                  </div>
                  {po.status === "ISSUED" && (
                    <button onClick={() => markDelivered(po.id)} className="btn-secondary py-1 px-2 text-[11px]">
                      Mark Delivered
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
