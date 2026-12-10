import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Users, UserCheck, UserPlus } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Departments & Organizational Structure | Ankesh Infra",
  description:
    "Live department directory across architecture, structural engineering, estimation, procurement, site execution, and compliance.",
  path: "/team",
});

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const departments = await prisma.department.findMany({
    include: {
      headUser: { select: { name: true } },
      _count: { select: { employees: true } },
    },
    orderBy: { code: "asc" },
  });

  return (
    <PublicShell>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            Departments & Organizational Structure
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-300">
            Live department structure driven directly from our ERP directory. Open or vacant department head positions are transparently indicated as recruitment progresses.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <div key={dept.id} className="card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-navy-900 px-2 py-0.5 font-mono text-xs text-gold-400">
                    {dept.code}
                  </span>
                  {dept.isVacant ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
                      <UserPlus className="h-3 w-3" /> Position Vacant
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                      <UserCheck className="h-3 w-3" /> Head Assigned
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold">{dept.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {dept.responsibilities}
                </p>
              </div>
              <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-charcoal-800 flex items-center justify-between">
                <span>Head: {dept.headUser?.name || "Open / Recruiting"}</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {dept._count.employees} staff
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/careers" className="btn-gold">
            View Open Positions & Careers
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
