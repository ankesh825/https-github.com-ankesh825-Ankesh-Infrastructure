import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy & DPDP Notice | Ankesh Infrastructure",
  description:
    "How Ankesh Infrastructure protects enquiry contact details, UTM campaign attribution, portal files, and user consent.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-5">
        <h1 className="font-display text-3xl font-bold">Privacy Policy &amp; DPDP Compliance Notice</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Ankesh Infrastructure collects only the business contact, project requirement, campaign attribution (UTM parameters), and vendor verification information voluntarily submitted with explicit consent through our public enquiry, checklist download, registration, and portal workflows.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          We never sell personal contact information or project data to third parties. Optional first-party or third-party analytics cookies load strictly when you grant consent via the privacy banner. You may clear browser storage at any time to withdraw analytics consent.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          All customer project records, financial documents, and compliance checklists are restricted by server-side Role-Based Access Control (RBAC) and logged in our security audit trail. Passwords are stored using salted cryptographic hashing and never in plaintext.
        </p>
      </section>
    </PublicShell>
  );
}
