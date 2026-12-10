import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "21-Stage Project Governance & BOQ Control | Ankesh Infra",
  description:
    "Standardized 21-stage project execution lifecycle, department accountability, and itemized BOQ budget governance.",
  path: "/project-management",
});

export default function ProjectManagementPage() {
  return (
    <CapabilityView
      badge="Project Management ERP"
      title="21-Stage Project Lifecycle & BOQ Governance"
      subtitle="Complete visibility across timelines, department ownership, budgets, risks, and client milestones."
      overview="Every project initiated at Ankesh Infrastructure runs on a standardized 21-stage lifecycle engine with audit-logged approvals, overdue stage monitoring, and BOQ cost control."
      deliverables={[
        "21-stage structured lifecycle tracking",
        "Department head & employee stage ownership",
        "BOQ & variation order cost governance",
        "Overdue deadline alerts & risk registers",
      ]}
    />
  );
}
