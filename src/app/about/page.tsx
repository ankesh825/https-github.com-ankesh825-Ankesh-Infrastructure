import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About Us | Turnkey Infrastructure Governance & 3D ERP",
  description:
    "About Ankesh Infrastructure: single-window project governance for petrol pumps, commercial, industrial, and residential builds.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <CapabilityView
      badge="Corporate Overview"
      title="About Ankesh Infrastructure"
      subtitle="Build. Manage. Deliver. A centralized turnkey project management and infrastructure coordination enterprise."
      overview="Ankesh Infrastructure serves as a single management partner for complex infrastructure and building developments—specializing in Petrol Pump Retail Outlets while scaling across Commercial, Residential, and Industrial projects. Our operating model unifies conceptual 3D planning, structured BOQ estimation, vendor coordination, compliance tracking, and executive Founder governance inside one platform."
      deliverables={[
        "Single-window project coordination from inquiry to handover",
        "Structured 21-stage lifecycle tracking per project",
        "12 functional departments with clear accountability",
        "Transparent cost estimation with rate-source attribution",
        "Dedicated Customer, Vendor, and Founder portals",
        "Strict separation of conceptual visualization from licensed engineering",
      ]}
      disclaimer="Ankesh Infrastructure coordinates projects and connects clients with qualified professionals. Regulated engineering calculations, hazardous-area petroleum designs, statutory submissions, and credit approvals remain the responsibility of appropriately licensed engineers, regulatory bodies, and regulated financial institutions."
    />
  );
}
