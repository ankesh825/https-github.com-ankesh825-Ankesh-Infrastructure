import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Careers & Department Openings | Ankesh Infrastructure",
  description:
    "Open engineering, architecture, estimation, and site supervision roles at Ankesh Infrastructure.",
  path: "/careers",
});

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const vacantDepts = await prisma.department.findMany({
    where: { isVacant: true },
    orderBy: { code: "asc" },
  });

  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Careers at Ankesh Infrastructure</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            We are building our core multidisciplinary departments. Open leadership and specialist positions are listed directly from our live HR/Department registry.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-4">
        <h2 className="font-display text-xl font-bold">Open Department Leadership & Specialist Tracks ({vacantDepts.length})</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {vacantDepts.map((dept) => (
            <div key={dept.id} className="card flex flex-col justify-between">
              <div>
                <span className="rounded bg-gold-500/15 px-2 py-0.5 font-mono text-xs text-gold-500">{dept.code}</span>
                <h3 className="mt-2 font-display text-base font-bold">{dept.name} — Department Lead / Specialist</h3>
                <p className="mt-1 text-xs text-slate-500">{dept.responsibilities}</p>
              </div>
              <Link href="/contact" className="mt-4 text-xs font-semibold text-gold-500 hover:underline">
                Submit Profile via Contact Desk →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
