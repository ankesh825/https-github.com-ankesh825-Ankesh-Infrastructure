import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ConsentAnalytics } from "@/components/analytics/ConsentAnalytics";
import { SITE_URL } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", variable: "--font-plus-jakarta" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ankesh Infrastructure | Turnkey Fuel Station Partner",
  description:
    "Turnkey petrol pump development, 3D architectural studio, itemized BOQ costing, and 21-stage execution governance across India.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Ankesh Infrastructure | Turnkey Fuel Station Partner",
    description:
      "Turnkey petrol pump development, 3D architectural studio, itemized BOQ costing, and 21-stage execution governance across India.",
    url: SITE_URL,
    siteName: "Ankesh Infrastructure",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ankesh Infrastructure | Turnkey Fuel Station Partner",
    description:
      "Turnkey petrol pump development, 3D architectural studio, itemized BOQ costing, and 21-stage execution.",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Ankesh Infrastructure",
    url: SITE_URL,
    slogan: "Build. Manage. Deliver.",
    founder: {
      "@type": "Person",
      name: "Ankesh Diwakar",
      jobTitle: "Founder & Chief Executive Officer",
    },
    email: "contact@ankeshinfrastructure.com",
  };

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${plusJakarta.variable} font-sans min-h-screen flex flex-col`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <ThemeProvider>
          {children}
          <ConsentAnalytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
