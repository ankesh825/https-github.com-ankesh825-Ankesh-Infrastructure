import React from "react";
import { CapabilityView } from "@/components/layout/CapabilityView";

export default function ConstructionPage() {
  return (
    <CapabilityView
      badge="Construction Management"
      title="Site Execution, Supervision & Quality Control"
      subtitle="Daily progress diaries, contractor coordination, safety inspections, defect tracking, and structured handover."
      overview="Site Managers and authorized contractors record daily site progress, labour deployment, material usage, weather delays, and quality inspections directly inside the project ERP."
      deliverables={[
        "Daily progress reports & site diary records",
        "Authorized contractor work order coordination",
        "Safety checklists & incident tracking",
        "Defect identification & corrective action logs",
        "Final commissioning & handover documentation",
      ]}
    />
  );
}
