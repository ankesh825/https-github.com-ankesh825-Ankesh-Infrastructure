"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { PROJECT_CATEGORIES } from "@/lib/constants";

export function EnquiryForm({
  defaultCategory = "PETROL_PUMP",
  defaultPlotArea = "",
  defaultRequirements = "",
  source = "WEBSITE",
  title = "Submit Project Enquiry",
}: {
  defaultCategory?: string;
  defaultPlotArea?: string;
  defaultRequirements?: string;
  source?: string;
  title?: string;
}) {
  const [form, setForm] = useState({
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    companyName: "",
    category: defaultCategory,
    location: "",
    plotAreaSqFt: defaultPlotArea,
    estimatedBudget: "",
    requirements: defaultRequirements,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          plotAreaSqFt: form.plotAreaSqFt ? Number(form.plotAreaSqFt) : undefined,
          estimatedBudget: form.estimatedBudget ? Number(form.estimatedBudget) : undefined,
          source,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry.");
      } else {
        setSuccessRef(data.enquiry.referenceCode);
      }
    } catch {
      setError("Network error while submitting enquiry.");
    } finally {
      setLoading(false);
    }
  };

  if (successRef) {
    return (
      <div className="card border-emerald-500/40 bg-emerald-500/5 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
        <h3 className="font-display text-lg font-bold">Enquiry Recorded in CRM</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Reference Code: <span className="font-mono font-bold text-gold-500">{successRef}</span>
        </p>
        <p className="text-xs text-slate-500">
          Your enquiry has been logged in the Ankesh Infrastructure CRM and routed to the Founder & Project Desk for review.
        </p>
        <button
          onClick={() => {
            setSuccessRef(null);
            setForm({
              contactName: "",
              contactEmail: "",
              contactPhone: "",
              companyName: "",
              category: defaultCategory,
              location: "",
              plotAreaSqFt: "",
              estimatedBudget: "",
              requirements: "",
            });
          }}
          className="btn-secondary mt-2"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">{title}</h2>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-name" className="mb-1 block text-xs font-medium">Full Name *</label>
          <input
            id="enquiry-name"
            required
            className="input-field"
            value={form.contactName}
            onChange={(e) => setForm({ ...form, contactName: e.target.value })}
            placeholder="Your full name"
          />
        </div>
        <div>
          <label htmlFor="enquiry-email" className="mb-1 block text-xs font-medium">Email Address *</label>
          <input
            id="enquiry-email"
            required
            type="email"
            className="input-field"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            placeholder="name@company.com"
          />
        </div>
        <div>
          <label htmlFor="enquiry-phone" className="mb-1 block text-xs font-medium">Phone Number *</label>
          <input
            id="enquiry-phone"
            required
            className="input-field"
            value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            placeholder="+91 98XXXXXXXX"
          />
        </div>
        <div>
          <label htmlFor="enquiry-company" className="mb-1 block text-xs font-medium">Company / Organization</label>
          <input
            id="enquiry-company"
            className="input-field"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Optional"
          />
        </div>
        <div>
          <label htmlFor="enquiry-category" className="mb-1 block text-xs font-medium">Project Category *</label>
          <select
            id="enquiry-category"
            className="input-field"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="enquiry-location" className="mb-1 block text-xs font-medium">Site City / Highway / State</label>
          <input
            id="enquiry-location"
            className="input-field"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g., NH-27, Lucknow, UP"
          />
        </div>
        <div>
          <label htmlFor="enquiry-plot" className="mb-1 block text-xs font-medium">Approx. Plot Area (Sq.Ft)</label>
          <input
            id="enquiry-plot"
            type="number"
            min="0"
            className="input-field"
            value={form.plotAreaSqFt}
            onChange={(e) => setForm({ ...form, plotAreaSqFt: e.target.value })}
            placeholder="e.g., 15000"
          />
        </div>
        <div>
          <label htmlFor="enquiry-budget" className="mb-1 block text-xs font-medium">Indicative Budget (INR)</label>
          <input
            id="enquiry-budget"
            type="number"
            min="0"
            className="input-field"
            value={form.estimatedBudget}
            onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}
            placeholder="Optional"
          />
        </div>
      </div>

      <div>
        <label htmlFor="enquiry-requirements" className="mb-1 block text-xs font-medium">Project Scope &amp; Requirements *</label>
        <textarea
          id="enquiry-requirements"
          required
          rows={4}
          className="input-field"
          value={form.requirements}
          onChange={(e) => setForm({ ...form, requirements: e.target.value })}
          placeholder="Describe your site readiness, LOI / land status, timeline expectations, and required coordination..."
        />
      </div>

      <button type="submit" disabled={loading} className="btn-gold w-full">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Submitting to CRM..." : "Submit Project Request"}
      </button>
    </form>
  );
}
