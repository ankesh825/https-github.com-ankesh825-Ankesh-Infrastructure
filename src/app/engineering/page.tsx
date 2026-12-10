import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Civil, Structural & MEP Engineering Coordination",
  description:
    "Structured engineering review and coordination with licensed structural, electrical, and petroleum specialists.",
  path: "/engineering",
});

export default function EngineeringPage() {
  return (
    <CapabilityView
      badge="Engineering Coordination"
      title="Structural, Civil & MEP Engineering Coordination"
      subtitle="Structured coordination of structural drawings, electrical layouts, plumbing, HVAC, and technical sign-offs."
      overview="Our Engineering department ensures that every conceptual design passes formal technical review and is assigned to qualified, licensed structural, electrical, and petroleum engineers before execution."
      deliverables={[
        "Structural drawing review & revision tracking",
        "Electrical, plumbing & HVAC coordination logs",
        "Pre-construction technical check-lists",
        "Testing & commissioning coordination",
      ]}
      disclaimer="Only appropriately qualified and licensed engineers are permitted to issue construction-ready structural, electrical, or hazardous-area petroleum engineering drawings."
    />
  );
}
