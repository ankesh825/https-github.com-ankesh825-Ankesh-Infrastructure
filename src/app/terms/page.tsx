import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Regulatory Disclaimers | Ankesh Infrastructure",
  description:
    "Terms covering conceptual 3D station visualizations, licensed PESO/structural sign-offs, and bank documentation support.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        <h1 className="font-display text-3xl font-bold">Terms & Conditions</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          1. Conceptual Visualizations: 3D models, floor plans, and concept views generated inside the 3D Petrol Pump Design Studio are preliminary conceptual tools unless explicitly marked &ldquo;Professionally Verified&rdquo; or &ldquo;Approved&rdquo; by qualified authorities.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          2. Regulated Engineering & Statutory Approvals: Underground storage systems, hazardous-area electrical works, structural engineering, and statutory submissions (PESO, Fire, NHAI, PCB) must be executed and signed off by appropriately licensed professionals and relevant government authorities.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          3. Financing Assistance: Ankesh Infrastructure provides project documentation coordination only and does not guarantee credit approval or act as a regulated financial institution.
        </p>
      </section>
    </PublicShell>
  );
}
