import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ankeshinfrastructure.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/services",
          "/architecture",
          "/engineering",
          "/construction",
          "/project-management",
          "/finance-assistance",
          "/industries/",
          "/interiors",
          "/studio-3d",
          "/projects",
          "/quote",
          "/guides/",
          "/insights",
          "/about",
          "/founder",
          "/team",
          "/contact",
        ],
        disallow: ["/portal/", "/api/", "/login", "/register", "/vendor-registration"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
