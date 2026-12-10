import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Turnkey Infrastructure Services | Ankesh Infrastructure",
  description:
    "Single management partner across 3D design, engineering coordination, itemized BOQ costing, bank documentation, and site delivery.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <CapabilityView
      badge="Turnkey Capabilities"
      title="Integrated Infrastructure & Project Services"
      subtitle="Centralized management across concept design, engineering coordination, estimation, procurement, site supervision, and handover."
      overview="Ankesh Infrastructure acts as your single management partner so clients do not have to coordinate fragmented architects, estimators, contractors, and documentation teams separately."
      deliverables={[
        "Site Assessment & Feasibility Coordination",
        "2D Concept Layouts & 3D Visualization Studio",
        "Detailed BOQ & Cost Estimation",
        "Finance & Bank Documentation Checklists",
        "Vendor Pre-Qualification & Procurement Control",
        "21-Stage Project Lifecycle & Site Supervision",
      ]}
    />
  );
}
