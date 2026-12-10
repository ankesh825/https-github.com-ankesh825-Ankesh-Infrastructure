import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "3D Petrol Pump Design Studio | Ankesh Infrastructure",
  description:
    "Configure 2, 4, or 6-bay fuel stations in WebGL 3D with exploded structural views, EV bays, underground tank cutaways, and GLB export.",
  path: "/studio-3d",
});

export default function Studio3DLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

