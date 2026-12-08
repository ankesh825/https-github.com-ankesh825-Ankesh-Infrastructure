"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { COMPANY_DEFAULTS } from "@/lib/constants";

export function SiteFooter() {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/public/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const companyName = settings.company_name || COMPANY_DEFAULTS.name;
  const tagline = settings.company_tagline || COMPANY_DEFAULTS.tagline;
  const email = settings.contact_email || COMPANY_DEFAULTS.email;
  const rawPhone = settings.contact_phone;
  const rawHq = settings.headquarters;
  const phone = rawPhone && !rawPhone.includes("Configure") ? rawPhone : "Scheduled via Consultation Desk";
  const hq = rawHq && !rawHq.includes("Configure") ? rawHq : "Pan-India Turnkey Operations";

  return (
    <footer className="no-print border-t border-slate-200 bg-navy-950 text-slate-300 dark:border-charcoal-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <Building2 className="h-5 w-5 text-gold-400" />
              <span className="font-display text-base font-bold">{companyName}</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">{tagline}</p>
            <p className="text-xs leading-relaxed text-slate-400">
              Centralized turnkey infrastructure coordination covering architectural concepts, engineering coordination, BOQ estimation, and project management.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Sectors & Studio</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/industries/petrol-pump" className="hover:text-gold-400">Petrol Pump Projects</Link></li>
              <li><Link href="/studio-3d" className="hover:text-gold-400">3D Petrol Pump Design Studio</Link></li>
              <li><Link href="/guides/petrol-pump-cost-breakdown" className="hover:text-gold-400">Petrol Pump Cost Guide</Link></li>
              <li><Link href="/guides/petrol-pump-plot-size-requirements" className="hover:text-gold-400">Plot Size &amp; Frontage Guide</Link></li>
              <li><Link href="/industries/commercial" className="hover:text-gold-400">Commercial Buildings</Link></li>
              <li><Link href="/industries/industrial" className="hover:text-gold-400">Industrial Infrastructure</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Enterprise Portals</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/login" className="hover:text-gold-400">Client, Employee & Founder Login</Link></li>
              <li><Link href="/portal/founder" className="hover:text-gold-400">Founder Control Center</Link></li>
              <li><Link href="/portal/customer" className="hover:text-gold-400">Customer Experience Portal</Link></li>
              <li><Link href="/vendor-registration" className="hover:text-gold-400">Vendor & Contractor Onboarding</Link></li>
              <li><Link href="/quote" className="hover:text-gold-400">Request Project Quotation</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Corporate & Governance</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Email: {email}</li>
              <li>Phone: {phone}</li>
              <li>Office: {hq}</li>
              <li className="pt-1 flex gap-4">
                <Link href="/privacy" className="hover:text-gold-400">Privacy Policy</Link>
                <Link href="/terms" className="hover:text-gold-400">Terms & Conditions</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-navy-800 pt-6 text-[11px] leading-relaxed text-slate-400 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {companyName}. All rights reserved.
          </p>
          <p>
            Regulatory Notice: All petroleum-specific designs, hazardous-area engineering, structural calculations, and statutory filings are coordinated through appropriately qualified and licensed professionals.
          </p>
        </div>
      </div>
    </footer>
  );
}
