"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight } from "lucide-react";

const SEARCH_ITEMS = [
  { title: "Home — Ankesh Infrastructure", href: "/", group: "Public" },
  { title: "3D Petrol Pump Design Studio (Interactive WebGL)", href: "/studio-3d", group: "Studio" },
  { title: "2D CAD, Floor Plan & MEP Layout Viewer", href: "/portal/drawings", group: "Studio" },
  { title: "GIS Site Intelligence & Sustainability Estimator", href: "/portal/gis", group: "ERP Portals" },
  { title: "Notification Center & Internal Comms", href: "/portal/notifications", group: "ERP Portals" },
  { title: "Petrol Pump Turnkey Projects", href: "/industries/petrol-pump", group: "Industries" },
  { title: "Commercial Buildings", href: "/industries/commercial", group: "Industries" },
  { title: "Residential Projects", href: "/industries/residential", group: "Industries" },
  { title: "Industrial Infrastructure", href: "/industries/industrial", group: "Industries" },
  { title: "Architecture & 3D Design", href: "/architecture", group: "Services" },
  { title: "Engineering Coordination", href: "/engineering", group: "Services" },
  { title: "Construction Management", href: "/construction", group: "Services" },
  { title: "Finance & Bank Documentation Assistance", href: "/finance-assistance", group: "Services" },
  { title: "Get a Project Quote", href: "/quote", group: "Actions" },
  { title: "Vendor & Contractor Registration", href: "/vendor-registration", group: "Actions" },
  { title: "Founder Profile — Ankesh Diwakar", href: "/founder", group: "Company" },
  { title: "Founder Control Center", href: "/portal/founder", group: "ERP Portals" },
  { title: "Enterprise Business Intelligence (BI)", href: "/portal/analytics", group: "ERP Portals" },
  { title: "21-Stage Project Lifecycle ERP", href: "/portal/projects", group: "ERP Portals" },
  { title: "BOQ & Estimation Engine", href: "/portal/boq", group: "ERP Portals" },
  { title: "Contracts & Document Control Center", href: "/portal/documents", group: "ERP Portals" },
  { title: "Procurement, POs & Inventory Stock", href: "/portal/procurement", group: "ERP Portals" },
  { title: "Construction Site Diary & Inspections", href: "/portal/site", group: "ERP Portals" },
  { title: "Asset & Equipment Management", href: "/portal/assets", group: "ERP Portals" },
  { title: "Facility Management & Post-Handover Maintenance", href: "/portal/facility", group: "ERP Portals" },
  { title: "Invoices & Payments ERP", href: "/portal/finance", group: "ERP Portals" },
  { title: "General Ledger, P&L & Balance Sheet", href: "/portal/accounting", group: "ERP Portals" },
  { title: "Knowledge & SOP Management Center", href: "/portal/knowledge", group: "ERP Portals" },
  { title: "Legal & Compliance Tracking", href: "/portal/compliance", group: "ERP Portals" },
  { title: "HR & Employee Onboarding ERP", href: "/portal/hr", group: "ERP Portals" },
  { title: "Support Tickets & Financing Checklist", href: "/portal/support", group: "ERP Portals" },
  { title: "Workflow Automation Engine", href: "/portal/automations", group: "ERP Portals" },
  { title: "AI Web Research Command Center (Module 23)", href: "/portal/research", group: "ERP Portals" },
  { title: "Customer Experience Portal", href: "/portal/customer", group: "ERP Portals" },
  { title: "Vendor & Contractor Portal", href: "/portal/vendor", group: "ERP Portals" },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = SEARCH_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.group.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/70 p-4 pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global Platform Search"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-charcoal-700 dark:bg-charcoal-900">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-charcoal-800">
          <Search className="h-5 w-5 text-gold-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, 3D Studio, ERP portals, BOQ, AI Research..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white"
          />
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-charcoal-800"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">No matching routes found.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  onClose();
                  router.push(item.href);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-charcoal-800"
              >
                <div>
                  <span className="font-medium text-slate-900 dark:text-slate-100">{item.title}</span>
                  <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-navy-800 dark:text-slate-400">
                    {item.group}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
