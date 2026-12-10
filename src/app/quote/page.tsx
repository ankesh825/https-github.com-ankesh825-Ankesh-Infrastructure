import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Request Turnkey Project Quote | Ankesh Infrastructure",
  description:
    "Submit your petrol pump, commercial, or industrial plot specs for 3D concept planning and itemized BOQ estimation.",
  path: "/quote",
});

export default function QuotePage({
  searchParams,
}: {
  searchParams?: { category?: string; plot?: string; notes?: string };
}) {
  const defaultCategory = searchParams?.category || "PETROL_PUMP";
  const defaultPlotArea = searchParams?.plot || "";
  const defaultRequirements = searchParams?.notes || "";

  return (
    <PublicShell>
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Request a Turnkey Project Quote</h1>
          <p className="mt-2 text-sm text-slate-300">
            Every quote request enters our CRM directly and can be converted by the Founder / Project Desk into a 21-stage tracked project with itemized BOQ estimation.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <EnquiryForm
          defaultCategory={defaultCategory}
          defaultPlotArea={defaultPlotArea}
          defaultRequirements={defaultRequirements}
          source="QUOTE_WORKFLOW"
          title="Project Scope & Estimation Request"
          mode="wizard"
        />
      </section>
    </PublicShell>
  );
}
