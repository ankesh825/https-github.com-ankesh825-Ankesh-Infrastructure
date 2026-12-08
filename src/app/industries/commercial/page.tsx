import React from "react";
import { CapabilityView } from "@/components/layout/CapabilityView";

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
