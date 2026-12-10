"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, ChevronDown, FileCheck2, HelpCircle, ShieldCheck } from "lucide-react";

const FAQS = [
  {
    q: "Do the 3D Petrol Pump Studio models and preliminary BOQs replace PESO or licensed structural approvals?",
    a: "No. All 3D conceptual layouts, underground tank cutaways, solar/rainwater sizing, and initial BOQ figures are planning and visualization tools. Hazardous-area petroleum piping, tank foundations, electrical zoning, structural calculations, and statutory PESO/Fire/NHAI filings must always be prepared and certified by qualified, licensed professionals.",
  },
  {
    q: "What plot dimensions can I plan in the Interactive Station Estimator & 3D Studio?",
    a: "Our interactive planner models plots from 8,000 Sq.Ft urban formats up to 40,000+ Sq.Ft highway plazas with 2 to 6 dispenser bays, C-Store / office blocks, and optional EV fast-charger bays so you can align early circulation with Oil Marketing Company (OMC) norms.",
  },
  {
    q: "How does Ankesh Infrastructure keep construction costs and site progress transparent?",
    a: "Every approved project runs inside our 21-stage Enterprise ERP with itemized BOQ rate-source attribution, milestone invoicing, vendor RFQs, and a tenant-isolated Customer Portal where landowners view stage timelines, 3D/2D revisions, and daily site progress records.",
  },
  {
    q: "How do you assist with bank financing and project loan documentation?",
    a: "We assemble structured project cost schedules, BOQ summaries, vendor quotations, and lender documentation checklists inside the Finance & Bank Documentation workspace, while leaving loan sanction and eligibility decisions strictly to regulated banks and financial institutions.",
  },
  {
    q: "Can contractors and material suppliers apply directly on the platform?",
    a: "Yes. Steel fabricators, PEB erectors, civil contractors, and MEP vendors can submit company credentials through our Vendor Registration portal. Management reviews and verifies every vendor before issuing RFQs or Purchase Orders.",
  },
];

export function EnterpriseFaqSection() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <section className="border-t border-slate-200 bg-slate-50/70 py-16 dark:border-charcoal-800 dark:bg-navy-950/40">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
              <HelpCircle className="h-4 w-4" /> Investor &amp; Governance FAQ
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Clear Answers Before You Break Ground
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              How our conceptual design tools, BOQ governance, and licensed engineering separation protect your capital.
            </p>

            <div className="mt-6 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-xl border transition ${
                      isOpen
                        ? "border-gold-500/60 bg-white shadow-sm dark:bg-charcoal-900"
                        : "border-slate-200 bg-white/80 dark:border-charcoal-800 dark:bg-charcoal-900/60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-sm font-bold text-navy-900 dark:text-white">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-gold-500 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-xs leading-relaxed text-slate-600 dark:border-charcoal-800 dark:text-slate-300">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card sticky top-24 overflow-hidden border-gold-500/40 bg-navy-950 p-7 text-white">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Pre-Project Readiness Desk
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold leading-snug">
                Ready to Scope Your Fuel Station or Commercial Asset?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Bring your plot size and city location. We convert your initial enquiry directly into a tracked scope with 3D concept massing and preliminary BOQ clarity.
              </p>

              <div className="mt-5 space-y-2.5 rounded-xl border border-navy-800 bg-navy-900/70 p-4 text-xs text-slate-200">
                <div className="font-semibold text-gold-400">Keep handy for your consultation:</div>
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Approximate plot dimensions &amp; road frontage width</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Target format (2 / 4 / 6 bays, EV or C-Store plaza)</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>City, highway corridor (NH/SH), and LOI stage</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <Link href="/quote" className="btn-gold w-full justify-center">
                  Request Project Quotation <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/studio-3d" className="btn-secondary w-full justify-center">
                  <Box className="h-4 w-4" /> Customize in 3D Studio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
