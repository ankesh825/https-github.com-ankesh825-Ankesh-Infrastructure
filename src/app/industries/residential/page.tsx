import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Residential Construction & Turnkey Homes | Ankesh Infra",
  description:
    "Transparent itemized BOQs, daily site progress tracking, and dedicated client portal for custom residential builds.",
  path: "/industries/residential",
});

export default function ResidentialPage() {
  return (
    <CapabilityView
      badge="Industry Sector"
      title="Residential Construction & Developments"
      subtitle="Transparent turnkey project management for custom residences, villas, and multi-unit housing projects."
      overview="Clients track every project milestone, material estimate, site photograph, and invoice directly through our isolated Customer Experience Portal."
      deliverables={[
        "Requirement collection & architectural planning",
        "Transparent itemized BOQ with verified rate dates",
        "Daily site progress tracking & quality checklists",
        "Customer portal for approvals and payment tracking",
      ]}
    />
  );
}
