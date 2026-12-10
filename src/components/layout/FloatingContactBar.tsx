"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, MessageCircle, Phone } from "lucide-react";

export function FloatingContactBar() {
  const [showTop, setShowTop] = useState(false);
  const [pagePath, setPagePath] = useState("/");

  const waDigits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[^0-9]/g, "");
  const officePhone = (process.env.NEXT_PUBLIC_OFFICE_PHONE || "").trim();

  useEffect(() => {
    setPagePath(window.location.pathname);
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello Ankesh Infrastructure, I would like to discuss a project from ${pagePath}.`
      )}`
    : null;

  return (
    <div className="no-print fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white/95 text-navy-900 shadow-lg backdrop-blur transition hover:border-gold-500 dark:border-charcoal-700 dark:bg-navy-900/95 dark:text-gold-400"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <div className="flex items-center gap-2">
        {officePhone && (
          <a
            href={`tel:${officePhone.replace(/\s+/g, "")}`}
            aria-label="Call Project Desk"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-navy-700 bg-navy-950/95 px-4 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:border-gold-500"
          >
            <Phone className="h-4 w-4 text-gold-400" />
            <span className="hidden sm:inline">Call Desk</span>
          </a>
        )}

        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Consultation"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white shadow-lg transition hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Desk
          </a>
        ) : (
          <Link
            href="/quote"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-gold-500/60 bg-navy-950/95 px-4 text-xs font-bold text-gold-400 shadow-lg backdrop-blur transition hover:bg-gold-500 hover:text-navy-950"
          >
            <MessageCircle className="h-4 w-4" /> Consult Project Desk
          </Link>
        )}
      </div>
    </div>
  );
}

