import React from "react";
import { CapabilityView } from "@/components/layout/CapabilityView";

export default function InteriorsPage() {
  return (
    <CapabilityView
      badge="Interior Projects"
      title="Commercial & Retail Interior Fit-Outs"
      subtitle="Turnkey coordination for retail convenience stores, customer service offices, corporate cabins, and hospitality spaces."
      overview="From space planning and material palettes to joinery, lighting, and MEP integration, we manage interior fit-out schedules and budgets under one roof."
      deliverables={[
        "Convenience store & office interior layout concepts",
        "Finish schedules & itemized interior BOQ",
        "Vendor & contractor coordination",
        "Quality inspection & snag-list closure",
      ]}
    />
  );
}
