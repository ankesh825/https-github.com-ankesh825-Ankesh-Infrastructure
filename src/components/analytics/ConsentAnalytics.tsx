"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, X } from "lucide-react";

const CONSENT_STORAGE_KEY = "ankesh_analytics_consent_v1";

export function ConsentAnalytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<"unknown" | "accepted" | "declined">("unknown");
  const [hydrated, setHydrated] = useState(false);

  const gaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim();
  const clarityId = (process.env.NEXT_PUBLIC_CLARITY_ID || "").trim();

  useEffect(() => {
    setHydrated(true);
    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === "accepted" || saved === "declined") {
        setConsent(saved);
      }
    } catch {
      // Ignore storage access errors in strict privacy contexts
    }
  }, []);

  const choose = (choice: "accepted" | "declined") => {
    setConsent(choice);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage write errors
    }
  };

  const isPortalOrAuth =
    pathname?.startsWith("/portal") || pathname === "/login" || pathname === "/register";

  const showBanner = hydrated && consent === "unknown" && !isPortalOrAuth;
  const shouldLoadScripts = consent === "accepted" && !isPortalOrAuth;

  return (
    <>
      {shouldLoadScripts && gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(gaId)}, { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {shouldLoadScripts && clarityId && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarityId)});`}
        </Script>
      )}

      {showBanner && (
        <aside
          aria-label="Cookie and analytics privacy notice"
          className="no-print fixed bottom-4 left-4 z-40 max-w-sm rounded-xl border border-charcoal-700 bg-navy-950/95 p-4 text-xs text-slate-200 shadow-2xl backdrop-blur"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-gold-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Privacy &amp; Analytics Preferences</span>
            </div>
            <button
              type="button"
              onClick={() => choose("declined")}
              aria-label="Decline optional cookies"
              className="rounded p-1 text-slate-400 hover:bg-navy-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 leading-relaxed text-slate-300">
            We use essential storage for portal security and theme preferences. Optional analytics helps improve our planning guides.{" "}
            <Link href="/privacy" className="text-gold-400 underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => choose("accepted")}
              className="rounded-lg bg-gold-500 px-3 py-1.5 font-semibold text-navy-950 hover:bg-gold-400"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => choose("declined")}
              className="rounded-lg border border-charcoal-700 bg-navy-900 px-3 py-1.5 font-semibold text-slate-200 hover:bg-navy-800"
            >
              Essential Only
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
