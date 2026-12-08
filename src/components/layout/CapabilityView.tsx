import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

interface CapabilityPageProps {
  badge: string;
  title: string;
  subtitle: string;
  overview: string;
  deliverables: string[];
  disclaimer?: string;
  primaryCta?: { label: string; href: string };
}

export function CapabilityView({
  badge,
  title,
  subtitle,
  overview,
  deliverables,
  disclaimer,
  primaryCta = { label: "Request Project Consultation", href: "/quote" },
}: CapabilityPageProps) {
  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            {badge}
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-3xl text-base text-slate-300">{subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={primaryCta.href} className="btn-gold">
              {primaryCta.label} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/studio-3d" className="btn-secondary">
              Explore 3D Design Studio
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="card">
          <h2 className="font-display text-xl font-bold">Coordination Scope</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{overview}</p>
        </div>

        <div className="card">
          <h2 className="font-display text-xl font-bold mb-4">Structured Deliverables & Governance</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {deliverables.map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {disclaimer && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            <ShieldAlert className="h-5 w-5 shrink-0 text-amber-500" />
            <p>{disclaimer}</p>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
