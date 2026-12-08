"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Building2 } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

export default function VendorRegistrationPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    companyName: "",
    vendorType: "SUPPLIER",
    serviceCategories: "",
    gstNumber: "",
    panNumber: "",
    city: "",
    state: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/public/vendor-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setDone(true);
      }
    } catch {
      setError("Network error during vendor registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Vendor & Contractor Registration</h1>
          <p className="mt-2 text-sm text-slate-300">
            Register your firm for RFQs, purchase orders, and turnkey work orders. All registrations remain in Pending Verification until reviewed by the Founder or Procurement Head.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {done ? (
          <div className="card text-center space-y-3 border-emerald-500/40 bg-emerald-500/5">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <h2 className="font-display text-xl font-bold">Registration Submitted (Pending Verification)</h2>
            <p className="text-sm text-slate-500">
              Your vendor account has been created and signed in. Verification status is strictly controlled by authorized company administrators.
            </p>
            <button onClick={() => router.push("/portal/vendor")} className="btn-gold">
              Go to Vendor Portal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card space-y-4">
            <div className="flex items-center gap-2 text-gold-500">
              <Building2 className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold">Business & Account Onboarding</h2>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Authorized Contact Name *</label>
                <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Company / Firm Name *</label>
                <input required className="input-field" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Business Email *</label>
                <input required type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Phone *</label>
                <input required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Partner Type *</label>
                <select className="input-field" value={form.vendorType} onChange={(e) => setForm({ ...form, vendorType: e.target.value })}>
                  <option value="SUPPLIER">Material / Equipment Supplier</option>
                  <option value="CONTRACTOR">Civil / PEB / MEP Contractor</option>
                  <option value="CONSULTANT">Licensed Technical Consultant</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Portal Password (min 8 chars) *</label>
                <input required minLength={8} type="password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Service / Supply Categories *</label>
                <input required className="input-field" placeholder="e.g. PEB Steel Canopy, ACP Cladding, Paver Blocks, Electrical Panels" value={form.serviceCategories} onChange={(e) => setForm({ ...form, serviceCategories: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">GST Number (Optional)</label>
                <input className="input-field" value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">PAN Number (Optional)</label>
                <input className="input-field" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">City</label>
                <input className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">State</label>
                <input className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-gold w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit for Verification
            </button>
          </form>
        )}
      </section>
    </PublicShell>
  );
}
