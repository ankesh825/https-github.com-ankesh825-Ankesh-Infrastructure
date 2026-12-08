import React from "react";

export function ArchitecturalVisual({
  variant,
  className = "",
}: {
  variant: "station" | "hq" | "construction";
  className?: string;
}) {
  if (variant === "station") {
    return (
      <svg
        viewBox="0 0 800 500"
        className={`h-full w-full ${className}`}
        preserveAspectRatio="xMidYMid slice"
        aria-label="Modern Fuel Station Architectural Dusk Illustration"
      >
        <defs>
          <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050914" />
            <stop offset="55%" stopColor="#0f1d42" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <radialGradient id="canopyGlow" cx="50%" cy="45%" r="48%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#C8A24A" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#050914" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="url(#duskSky)" />
        <ellipse cx="380" cy="250" rx="340" ry="180" fill="url(#canopyGlow)" />
        {/* Horizon & Forecourt Slab */}
        <polygon points="0,350 800,320 800,500 0,500" fill="#0f172a" />
        <polygon points="90,360 660,340 720,440 40,460" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
        {/* Background Convenience Store & Glass Curtain Wall */}
        <rect x="430" y="210" width="240" height="125" fill="#0A1128" stroke="#475569" strokeWidth="2" />
        <rect x="445" y="232" width="140" height="95" fill="#1d4ed8" fillOpacity="0.28" stroke="#93c5fd" strokeOpacity="0.6" />
        {[480, 515, 550].map((mx) => (
          <line key={mx} x1={mx} y1="232" x2={mx} y2="327" stroke="#0f172a" strokeWidth="3" />
        ))}
        <rect x="430" y="204" width="245" height="10" fill="#C8A24A" />
        {/* Cantilevered Fuel Canopy */}
        <polygon points="105,155 545,142 575,186 80,198" fill="#0A1128" stroke="#C8A24A" strokeWidth="2.5" />
        <polygon points="80,192 575,180 575,189 80,201" fill="#C8A24A" />
        {/* Canopy Luminaires */}
        {[155, 250, 345, 440].map((lx) => (
          <rect key={lx} x={lx} y="196" width="38" height="6" rx="2" fill="#fef08a" />
        ))}
        {/* Steel H-Columns */}
        <rect x="175" y="198" width="18" height="162" fill="#94a3b8" />
        <rect x="420" y="190" width="18" height="164" fill="#94a3b8" />
        {/* Fuel Dispenser Islands */}
        {[220, 335].map((dx) => (
          <g key={dx}>
            <rect x={dx - 16} y="346" width="60" height="14" rx="4" fill="#eab308" />
            <rect x={dx} y="286" width="28" height="60" rx="3" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" />
            <rect x={dx + 4} y="298" width="20" height="14" fill="#0284c7" />
            <rect x={dx - 2} y="280" width="32" height="8" fill="#C8A24A" />
          </g>
        ))}
        {/* Highway Monument Totem */}
        <rect x="695" y="105" width="44" height="235" rx="3" fill="#0A1128" stroke="#C8A24A" strokeWidth="2" />
        <rect x="703" y="120" width="28" height="32" fill="#C8A24A" />
        <rect x="703" y="168" width="28" height="16" fill="#22c55e" fillOpacity="0.8" />
        <rect x="703" y="192" width="28" height="16" fill="#f59e0b" fillOpacity="0.8" />
      </svg>
    );
  }

  if (variant === "hq") {
    return (
      <svg
        viewBox="0 0 800 500"
        className={`h-full w-full ${className}`}
        preserveAspectRatio="xMidYMid slice"
        aria-label="Corporate Infrastructure Headquarters Illustration"
      >
        <defs>
          <linearGradient id="hqSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#050914" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#hqSky)" />
        <rect x="0" y="385" width="800" height="115" fill="#0f172a" />
        {/* Main Glass Tower */}
        <rect x="190" y="75" width="260" height="310" fill="#0A1128" stroke="#C8A24A" strokeWidth="2" />
        {[120, 165, 210, 255, 300, 345].map((y) => (
          <line key={y} x1="190" y1={y} x2="450" y2={y} stroke="#334155" strokeWidth="2" />
        ))}
        {[240, 290, 340, 390].map((x) => (
          <line key={x} x1={x} y1="75" x2={x} y2="385" stroke="#1e293b" strokeWidth="2" />
        ))}
        {/* Illuminated Studio Floors */}
        <rect x="200" y="216" width="240" height="34" fill="#fef08a" fillOpacity="0.16" />
        <rect x="200" y="261" width="240" height="34" fill="#38bdf8" fillOpacity="0.16" />
        {/* Side Executive Wing */}
        <rect x="450" y="170" width="180" height="215" fill="#141B2D" stroke="#475569" strokeWidth="2" />
        <rect x="450" y="164" width="185" height="8" fill="#C8A24A" />
        {/* Entrance Portico */}
        <rect x="255" y="330" width="130" height="55" fill="#1d4ed8" fillOpacity="0.35" stroke="#C8A24A" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 500"
      className={`h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid slice"
      aria-label="Pre-Engineered Steel Construction Illustration"
    >
      <defs>
        <linearGradient id="siteSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A1128" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#siteSky)" />
      <rect x="0" y="370" width="800" height="130" fill="#1e293b" />
      {/* PEB Structural Steel Portal Frames */}
      {[120, 260, 400, 540, 680].map((x) => (
        <g key={x}>
          <rect x={x - 7} y="150" width="14" height="220" fill="#cbd5e1" />
          <rect x={x - 16} y="355" width="32" height="16" fill="#64748b" />
        </g>
      ))}
      <polygon points="105,150 400,95 695,150 695,165 400,112 105,165" fill="#C8A24A" />
      {[180, 290, 510, 620].map((px) => (
        <line key={px} x1={px} y1="125" x2={px} y2="370" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" />
      ))}
      {/* Tower Crane Silhouette */}
      <rect x="60" y="55" width="12" height="315" fill="#f59e0b" />
      <rect x="35" y="65" width="240" height="10" fill="#f59e0b" />
    </svg>
  );
}
