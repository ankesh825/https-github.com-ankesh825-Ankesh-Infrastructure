import React from "react";
import type { Metadata } from "next";
import { CapabilityView } from "@/components/layout/CapabilityView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Architectural Planning & 3D Design | Ankesh Infra",
  description:
    "Conceptual 2D layouts, 3D fuel station massing, forecourt canopy design, and structured revision workflows.",
  path: "/architecture",
});

export default function ArchitecturePage() {
  return (
    <CapabilityView
      badge="Architecture & Design"
      title="Architectural Planning & 3D Visualization"
      subtitle="Conceptual 2D layouts, 3D station massing, facade styling, lighting previews, and structured revision control."
      overview="Our Architecture & Design department develops visual concepts and spatial planning with formal approval workflows (Draft → Internal Review → Professional Review → Customer Review → Approved → Superseded)."
      deliverables={[
        "Interactive WebGL 3D concept exploration",
        "Front, rear, side, top, isometric & aerial elevation previews",
        "Exploded architectural layer inspection",
        "Material, canopy, signage & lighting customization",
        "Revision history & client approval tracking",
      ]}
      disclaimer="Conceptual 3D visualizations are intended for spatial and aesthetic alignment only. Construction-ready drawings require formal verification and sign-off by licensed architects and engineers."
      primaryCta={{ label: "Open 3D Design Studio", href: "/studio-3d" }}
    />
  );
}
