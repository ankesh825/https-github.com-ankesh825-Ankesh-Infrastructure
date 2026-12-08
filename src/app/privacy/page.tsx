import React from "react";
import { PublicShell } from "@/components/layout/PublicShell";

export default function PrivacyPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Ankesh Infrastructure collects only the business contact, project requirement, and vendor verification information voluntarily submitted through our public enquiry, registration, and portal workflows.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          All customer project records, financial documents, and compliance checklists are restricted by server-side Role-Based Access Control (RBAC) and logged in our security audit trail. Passwords are stored using salted cryptographic hashing and never in plaintext.
        </p>
      </section>
    </PublicShell>
  );
}
