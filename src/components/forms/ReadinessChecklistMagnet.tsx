"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, FileCheck2, Loader2, Printer } from "lucide-react";

const READINESS_CHECKLIST_TEXT = `ANKESH INFRASTRUCTURE — 21-POINT PETROL PUMP PROJECT READINESS CHECKLIST
Notice: Conceptual & coordination guide only. Verify all statutory dimensions and rules with your LOI, NHAI/PWD, PESO, and State Fire Directorate.

PHASE A — LAND, FRONTAGE & PRE-DESIGN CHECKS
[ ] 1. Clear title deed, 7/12 / Jamabandi extract, and zero encumbrance verification
[ ] 2. Plot frontage and depth measured against OMC urban vs. highway category norms
[ ] 3. Soil bearing capacity (SBC) & water-table investigation booked before tank vault BOQ
[ ] 4. Highway median gap, acceleration/deceleration taper, and overhead HT line clearance check
[ ] 5. Conceptual 3D massing prepared on /studio-3d for land alignment review

PHASE B — STATUTORY & APPROVAL TRACKING
[ ] 6. Valid Oil Marketing Company (OMC) Dealership LOI in hand
[ ] 7. Change of Land Use (CLU) / Non-Agricultural conversion filing initiated
[ ] 8. PESO prior approval drawing set prepared by PESO-competent petroleum consultant
[ ] 9. District Magistrate (DM) No-Objection Certificate application bundle compiled
[ ] 10. NHAI / State PWD Highway Access Permission dossier submitted
[ ] 11. State Fire & Emergency Services provisional Fire NOC dossier prepared
[ ] 12. State Pollution Control Board (Consent to Establish) & Tree/Revenue NOCs tracked

PHASE C — CIVIL, CANOPY, MEP & EQUIPMENT EXECUTION
[ ] 13. Earthwork, boundary wall, and storm-water oil-separator drainage in BOQ
[ ] 14. Underground HSD/MS tank PCC vault, sand-filling, and manhole chamber engineering approved
[ ] 15. M40/M50 forecourt rigid pavement PQC panel joint & load-transfer design reviewed
[ ] 16. PEB canopy structural stability check, wind-load design, and false-ceiling branding scope
[ ] 17. Sales building, ATM/C-Store block, restroom, and generator acoustic enclosure finalized
[ ] 18. Flame-proof electrical panels, earthing grid (separate neutral/body/lightning), and DU conduits
[ ] 19. Future-ready EV fast-charger transformer feeder spare conduits & solar canopy routing included

PHASE D — COMMISSIONING & HANDOVER
[ ] 20. Hydro-testing, earthing impedance test, Calibration, and PESO Form-XIV final license check
[ ] 21. As-built drawings, warranty registers, and snag-closure sign-off archived in portal

Discuss your specific plot and BOQ at https://ankeshinfrastructure.com/quote
`;

export function ReadinessChecklistMagnet() {
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [location, setLocation] = useState("");
  const [consentGiven, setConsentGiven] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const params = new URLSearchParams(window.location.search);
      const res = await fetch("/api/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName,
          contactEmail,
          contactPhone,
          location,
          category: "CONSULTANCY",
          requirements: "Requested 21-Point Petrol Pump Project Readiness Checklist download from /insights.",
          source: "CHECKLIST_LEAD_MAGNET",
          utmSource: params.get("utm_source") || undefined,
          utmMedium: params.get("utm_medium") || undefined,
          utmCampaign: params.get("utm_campaign") || undefined,
          landingPage: window.location.pathname,
          referrer: document.referrer || undefined,
          consentGiven,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to verify details. Please check your inputs.");
      } else {
        setRefCode(data.enquiry?.referenceCode || "CONFIRMED");
      }
    } catch {
      setError("Network error while unlocking checklist. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const downloadChecklist = () => {
    const blob = new Blob([READINESS_CHECKLIST_TEXT], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Ankesh-Infrastructure-Petrol-Pump-Readiness-Checklist.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="readiness-checklist" className="card border-gold-500/40 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 p-6 text-white">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-400">
            <FileCheck2 className="h-3.5 w-3.5" /> Free Landowner Resource
          </span>
          <h2 className="font-display text-2xl font-bold">
            21-Point Petrol Pump Project Readiness Checklist
          </h2>
          <p className="text-sm text-slate-300">
            Verify land frontage, PESO &amp; DM NOC sequencing, tank vault BOQ checkpoints, M40/M50 forecourt paving, and EV conduit readiness before mobilizing contractors.
          </p>
          <p className="text-[11px] text-slate-400">
            Conceptual governance checklist only — always verify statutory requirements against official OMC LOI, PESO, and State Fire Directorate rules.
          </p>
        </div>

        {refCode ? (
          <div className="w-full max-w-md rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
              <CheckCircle2 className="h-5 w-5" /> Checklist Unlocked (Ref: {refCode})
            </div>
            <p className="text-xs text-slate-200">
              Your download is ready. Keep this checklist alongside your LOI and soil investigation report.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={downloadChecklist}
                className="btn-gold text-xs"
              >
                <Download className="h-4 w-4" /> Download Checklist (.txt)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 inline-flex items-center gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" /> Print Page
              </button>
            </div>
            <div className="pt-1">
              <Link href="/quote" className="text-xs font-semibold text-gold-400 hover:underline">
                Need a site-specific BOQ quote? Continue to Quote Wizard &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUnlock} className="w-full max-w-md space-y-3 rounded-xl border border-charcoal-700 bg-navy-950/70 p-4">
            {error && (
              <div className="rounded border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-300">
                {error}
              </div>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-name" className="mb-1 block text-[11px] font-medium text-slate-300">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  required
                  minLength={2}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your name"
                  className="input-field bg-navy-900 text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="mb-1 block text-[11px] font-medium text-slate-300">
                  Phone / WhatsApp *
                </label>
                <input
                  id="chk-phone"
                  required
                  minLength={7}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91..."
                  className="input-field bg-navy-900 text-xs text-white"
                />
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-email" className="mb-1 block text-[11px] font-medium text-slate-300">
                  Email *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="input-field bg-navy-900 text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="chk-city" className="mb-1 block text-[11px] font-medium text-slate-300">
                  Plot City / State
                </label>
                <input
                  id="chk-city"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, State"
                  className="input-field bg-navy-900 text-xs text-white"
                />
              </div>
            </div>
            <label className="flex items-start gap-2 text-[11px] text-slate-300">
              <input
                type="checkbox"
                required
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-gold-500"
              />
              <span>
                I consent to receive the readiness checklist and project follow-up per the{" "}
                <Link href="/privacy" className="text-gold-400 underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            <button type="submit" disabled={submitting} className="btn-gold w-full justify-center text-xs">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {submitting ? "Preparing Checklist..." : "Unlock & Download Readiness Checklist"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
