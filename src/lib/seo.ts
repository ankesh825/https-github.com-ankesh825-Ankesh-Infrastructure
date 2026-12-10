import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ankeshinfrastructure.com").replace(/\/+$/, "");

/** Builds concise SEO metadata (title <= 60 chars, description <= 155 chars, canonical & OG). */
export function buildMetadata(opts: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  const cleanTitle = opts.title.slice(0, 60);
  const cleanDesc = opts.description.slice(0, 155);
  const canonicalUrl = `${SITE_URL}${opts.path === "/" ? "" : opts.path}`;

  return {
    title: cleanTitle,
    description: cleanDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: cleanTitle,
      description: cleanDesc,
      url: canonicalUrl,
      siteName: "Ankesh Infrastructure",
      type: opts.type || "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: cleanTitle,
      description: cleanDesc,
    },
  };
}

