import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ankesh Infrastructure — Turnkey Petrol Pump & Infrastructure Engineering";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(145deg, #060D21 0%, #0F1B3D 100%)",
          color: "#F8FAFC",
          border: "4px solid #C8A24A",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#E6C675",
            textTransform: "uppercase",
          }}
        >
          ANKESH INFRASTRUCTURE &bull; BUILD. MANAGE. DELIVER.
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.12, color: "#FFFFFF" }}>
            Turnkey Fuel Stations, Commercial Plazas &amp; PEB Landmarks.
          </div>
          <div style={{ fontSize: 26, color: "#CBD5E1", maxWidth: "90%" }}>
            Interactive 3D Petrol Pump Studio, Itemized BOQ Cost Schedules, Bank Documentation &amp; 21-Stage Execution Governance.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(200,162,74,0.45)",
            paddingTop: 22,
            fontSize: 20,
            color: "#E6C675",
          }}
        >
          <span>Founder &amp; CEO: Ankesh Diwakar</span>
          <span>ankeshinfrastructure.com</span>
        </div>
      </div>
    ),
    size
  );
}

