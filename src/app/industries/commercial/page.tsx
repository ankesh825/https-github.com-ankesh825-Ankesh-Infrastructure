import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Commercial Buildings & Retail Hub Delivery | Ankesh Infra",
  description:
    "Turnkey architectural planning, MEP coordination, BOQ control, and site management for commercial buildings and highway plazas.",
  path: "/industries/commercial",
});

export default function CommercialPage() {
  return (
    <CapabilityView
      badge="Industry Sector"
      title="Commercial Buildings & Retail Plazas"
      subtitle="Structured turnkey coordination for corporate offices, commercial complexes, showrooms, and highway retail hubs."
      overview="We coordinate architectural planning, structural engineering review, MEP integration, BOQ cost governance, vendor procurement, and site quality reporting for commercial developments."
      deliverables={[
        "Feasibility & space utilization coordination",
        "Conceptual 3D elevation & facade visualization",
        "Trade-wise BOQ and contractor quotation comparison",
        "Milestone-linked billing and site inspection logs",
      ]}
    />
  );
}
