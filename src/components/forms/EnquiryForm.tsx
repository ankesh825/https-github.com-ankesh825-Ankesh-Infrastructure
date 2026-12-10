"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { PROJECT_CATEGORIES } from "@/lib/constants";

const STEPS = [
  { id: 1, title: "Project Type" },
  { id: 2, title: "Plot & Location" },
  { id: 3, title: "Scope & Budget" },
  { id: 4, title: "Contact Details" },
] as const;

export function EnquiryForm({
  defaultCategory = "PETROL_PUMP",
  defaultPlotArea = "",
  defaultRequirements = "",
  source = "WEBSITE",
  title = "Submit Project Enquiry",
  mode = "compact",
}: {
  defaultCategory?: string;
  defaultPlotArea?: string;
  defaultRequirements?: string;
  source?: string;
  title?: string;
  mode?: "compact" | "wizard";
}) {
  const [step, setStep] = useState(1);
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
    consentGiven: true,
    _hp: "",
  });
  const [utm, setUtm] = useState({
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    landingPage: "",
    referrer: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ ref: string; emailSent: boolean } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
      landingPage: window.location.pathname || "/",
      referrer: document.referrer || "",
    });
  }, []);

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
          utmSource: utm.utmSource || undefined,
          utmMedium: utm.utmMedium || undefined,
          utmCampaign: utm.utmCampaign || undefined,
          landingPage: utm.landingPage || undefined,
          referrer: utm.referrer || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please verify fields or try again.");
      } else {
        setSuccessInfo({
          ref: data.enquiry.referenceCode,
          emailSent: Boolean(data.enquiry.emailSent),
        });
      }
    } catch {
      const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
      const fallback = waNumber
        ? ` You can also message our Project Desk directly via WhatsApp (+${waNumber.replace(/[^0-9]/g, "")}).`
        : " Please check your connection and try again.";
      setError(`Network error while submitting enquiry.${fallback}`);
    } finally {
      setLoading(false);
    }
  };

  if (successInfo) {
    return (
      <div className="card border-emerald-500/40 bg-emerald-500/5 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
        <h2 className="font-display text-lg font-bold">Enquiry Recorded in CRM</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Reference Code: <span className="font-mono font-bold text-gold-500">{successInfo.ref}</span>
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {successInfo.emailSent
            ? "A confirmation email has been dispatched and your request is routed to the Founder & Project Desk."
            : "Your enquiry is saved directly in our CRM and queued for Founder & Project Desk review."}
        </p>
        <button
          type="button"
          onClick={() => {
            setSuccessInfo(null);
            setStep(1);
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
              consentGiven: true,
              _hp: "",
            });
          }}
          className="btn-secondary mt-2"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  const isWizard = mode === "wizard";

  const advanceStep = () => {
    setError(null);
    if (step === 3 && form.requirements.trim().length < 10) {
      setError("Please add at least a brief 10-character summary of your project scope.");
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">{title}</h2>
        {isWizard && (
          <span className="rounded-full bg-gold-500/15 px-3 py-1 text-[11px] font-bold text-gold-600 dark:text-gold-400">
            Step {step} of {STEPS.length}: {STEPS[step - 1].title}
          </span>
        )}
      </div>

      {isWizard && (
        <div className="grid grid-cols-4 gap-2" aria-label="Quote form progress">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id <= step) setStep(s.id);
              }}
              className={`rounded-lg border px-2 py-2 text-left text-[11px] font-semibold transition ${
                s.id === step
                  ? "border-gold-500 bg-gold-500/15 text-gold-700 dark:text-gold-400"
                  : s.id < step
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-slate-200 text-slate-500 dark:border-charcoal-800 dark:text-slate-400"
              }`}
            >
              <div className="text-[10px] opacity-75">0{s.id}</div>
              <div className="truncate">{s.title}</div>
            </button>
          ))}
        </div>
      )}

      {/* Hidden bot honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={form._hp}
        onChange={(e) => setForm({ ...form, _hp: e.target.value })}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Project Category */}
      {(!isWizard || step === 1) && (
        <div className={isWizard ? "space-y-3" : ""}>
          <div>
            <label htmlFor="enquiry-category" className="mb-1 block text-xs font-medium">
              Project Category *
            </label>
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
        </div>
      )}

      {/* Step 2: Plot & Location */}
      {(!isWizard || step === 2) && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-location" className="mb-1 block text-xs font-medium">
              Site City / Highway / State
            </label>
            <input
              id="enquiry-location"
              className="input-field"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., NH-27, Lucknow, UP"
            />
          </div>
          <div>
            <label htmlFor="enquiry-plot" className="mb-1 block text-xs font-medium">
              Approx. Plot Area (Sq.Ft)
            </label>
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
        </div>
      )}

      {/* Step 3: Budget & Scope */}
      {(!isWizard || step === 3) && (
        <div className="space-y-4">
          <div>
            <label htmlFor="enquiry-budget" className="mb-1 block text-xs font-medium">
              Indicative Budget (INR)
            </label>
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
          <div>
            <label htmlFor="enquiry-requirements" className="mb-1 block text-xs font-medium">
              Project Scope &amp; Requirements *
            </label>
            <textarea
              id="enquiry-requirements"
              required={!isWizard || step === 4}
              rows={4}
              className="input-field"
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              placeholder="Describe your site readiness, LOI / land status, timeline expectations, and required coordination..."
            />
          </div>
        </div>
      )}

      {/* Step 4: Contact Details & Consent */}
      {(!isWizard || step === 4) && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="enquiry-name" className="mb-1 block text-xs font-medium">
                Full Name *
              </label>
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
              <label htmlFor="enquiry-email" className="mb-1 block text-xs font-medium">
                Email Address *
              </label>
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
              <label htmlFor="enquiry-phone" className="mb-1 block text-xs font-medium">
                Phone Number *
              </label>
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
              <label htmlFor="enquiry-company" className="mb-1 block text-xs font-medium">
                Company / Organization
              </label>
              <input
                id="enquiry-company"
                className="input-field"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Optional"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={form.consentGiven}
              onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
              className="mt-0.5 accent-gold-500"
            />
            <span>
              I agree to allow Ankesh Infrastructure to contact me regarding this enquiry and understand conceptual estimates remain subject to site survey and licensed engineering review.
            </span>
          </label>
        </div>
      )}

      {isWizard ? (
        <div className="flex items-center justify-between gap-3 pt-1">
          {step > 1 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button type="button" onClick={advanceStep} className="btn-gold">
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="submit" disabled={loading} className="btn-gold">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Submitting to CRM..." : "Submit Project Request"}
            </button>
          )}
        </div>
      ) : (
        <button type="submit" disabled={loading} className="btn-gold w-full">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Submitting to CRM..." : "Submit Project Request"}
        </button>
      )}
    </form>
  );
}
