import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "PESO, Fire NOC & Statutory Approval Roadmap | Ankesh Infrastructure",
  description:
    "Understand the sequence of NOCs and licensed statutory filings required before commissioning a fuel retail outlet: District Magistrate, PESO, NHAI/PWD, Fire NOC, and PCB.",
};

const MILESTONES = [
  { step: "01", title: "OMC Letter of Intent (LOI) & Land Conversion", detail: "Commercial / non-agricultural land conversion (CLU) aligned with dealership LOI boundaries." },
  { step: "02", title: "PESO Prior Approval (Initial Layout)", detail: "Licensed petroleum engineer drawings submitted under Petroleum Rules for underground tank & dispenser safety distances." },
  { step: "03", title: "Highway Access Permission (NHAI / PWD / Municipal)", detail: "Access road, deceleration lane, drainage culvert, and IRC distance-norm clearance from road authorities." },
  { step: "04", title: "District Magistrate (DM) NOC & Department Clearances", detail: "Coordinated clearances from Police, Revenue, Fire & Emergency Services, Forest/PCB (Consent to Establish), and Electricity Board." },
  { step: "05", title: "Construction Execution & PESO Final Commissioning License", detail: "Hydro-testing of tanks/piping, earthing certificates, as-built drawings, and final PESO Form-XIV license grant." },
];

export default function PesoApprovalGuidePage() {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link href="/insights" className="text-xs font-semibold text-gold-400 hover:underline">
            &larr; Back to Guides &amp; Insights
          </Link>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            PESO, Fire NOC &amp; Statutory Approval Sequence
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            How organized project tracking prevents document bottlenecks across District Magistrate, Highway, Fire, Environmental, and PESO offices.
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-3">
          {MILESTONES.map((m) => (
            <div key={m.step} className="card flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 font-display text-xs font-bold text-gold-400">
                {m.step}
              </div>
              <div>
                <h2 className="font-display text-base font-bold">{m.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{m.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Compliance Tracking Note: Ankesh Infrastructure provides structured milestone tracking and coordination workflows; statutory approvals and hazardous-area filings are executed strictly through qualified licensed engineers and authorized government portals.
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/quote?category=PETROL_PUMP" className="btn-gold">
            <ClipboardCheck className="h-4 w-4" /> Request Approval &amp; Execution Scope
          </Link>
          <Link href="/industries/petrol-pump" className="btn-secondary">
            View Full Petrol Pump Lifecycle <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </PublicShell>
  );
}
