import React from "react";
import { CapabilityView } from "@/components/layout/CapabilityView";

export default function IndustrialPage() {
  return (
    <CapabilityView
      badge="Industry Sector"
      title="Industrial Infrastructure & PEB Facilities"
      subtitle="Pre-engineered buildings, logistics warehouses, industrial sheds, and utility civil infrastructure."
      overview="We coordinate PEB structural fabricators, civil foundation teams, industrial electrical/MEP consultants, and safety compliance tracking."
      deliverables={[
        "PEB structural & civil foundation coordination",
        "Vendor pre-qualification & steel rate comparison",
        "Safety inspection & work-permit tracking",
        "Testing, commissioning & handover documentation",
      ]}
    />
  );
}
