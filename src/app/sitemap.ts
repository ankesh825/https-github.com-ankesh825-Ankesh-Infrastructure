import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ankeshinfrastructure.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/services",
    "/architecture",
    "/engineering",
    "/construction",
    "/project-management",
    "/finance-assistance",
    "/industries/petrol-pump",
    "/industries/commercial",
    "/industries/residential",
    "/industries/industrial",
    "/interiors",
    "/studio-3d",
    "/projects",
    "/quote",
    "/insights",
    "/guides/petrol-pump-cost-breakdown",
    "/guides/petrol-pump-plot-size-requirements",
    "/guides/peso-fire-noc-approval-process",
    "/guides/ev-charging-cstore-integration",
    "/about",
    "/founder",
    "/team",
    "/careers",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const now = new Date();
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/studio-3d" || route.startsWith("/guides") ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/studio-3d" || route.startsWith("/guides") || route === "/industries/petrol-pump" ? 0.9 : 0.7,
  }));
}
