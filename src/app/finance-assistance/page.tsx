import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Project Cost Schedules & Bank Documentation Support",
  description:
    "Organized BOQ estimates, milestone billing schedules, and customer-authorized documentation packs for lender review.",
  path: "/finance-assistance",
});

export default function FinanceAssistancePage() {
  return (
    <CapabilityView
      badge="Finance & Banking Coordination"
      title="Customer Financing & Loan Documentation Assistance"
      subtitle="Organized project cost schedules, document checklists, and bank coordination support."
      overview="We assist clients in preparing structured project cost estimates, BOQ summaries, and required project documentation packages for presentation to banks and regulated lending institutions."
      deliverables={[
        "Customer loan documentation checklist",
        "Project cost estimate & milestone schedule",
        "Bank meeting & follow-up tracking",
        "Customer-authorized document sharing",
      ]}
      disclaimer="Ankesh Infrastructure is not a bank, NBFC, or financial institution. We never guarantee loan approval, fabricate financial eligibility, or submit credit applications without explicit customer authorization. All credit decisions remain solely with regulated lenders."
    />
  );
}
