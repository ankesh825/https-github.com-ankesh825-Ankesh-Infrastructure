"use client";

import React, { useEffect, useState } from "react";

const VIDEO_DESKTOP = "/videos/ankesh-corporate-intro-16x9.mp4";

/** Subtle muted atmospheric background video for desktop Hero (disabled on mobile for fast LCP). */
export function HeroBackgroundVideo() {
  const [enableVideo, setEnableVideo] = useState(false);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 768px)");

    const update = () => {
      setEnableVideo(!mqMotion.matches && mqDesktop.matches);
    };
    update();

    mqMotion.addEventListener("change", update);
    mqDesktop.addEventListener("change", update);
    return () => {
      mqMotion.removeEventListener("change", update);
      mqDesktop.removeEventListener("change", update);
    };
  }, []);

  if (!enableVideo) return null;

  return (
    <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
      <video
        src={VIDEO_DESKTOP}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover opacity-35 saturate-110"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/60" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/70" />
    </div>
  );
}
