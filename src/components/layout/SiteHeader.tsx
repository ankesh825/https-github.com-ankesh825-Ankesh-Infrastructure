"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  ChevronDown,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  Box,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [user, setUser] = useState<{ name: string; roles: string[] } | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const portalHref = user?.roles?.includes("FOUNDER")
    ? "/portal/founder"
    : user?.roles?.includes("VENDOR") || user?.roles?.includes("CONTRACTOR")
    ? "/portal/vendor"
    : user?.roles?.includes("CUSTOMER")
    ? "/portal/customer"
    : user
    ? "/portal/founder"
    : "/login";

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-charcoal-800 dark:bg-navy-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400 ring-1 ring-gold-500/40 dark:bg-navy-800">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold tracking-tight text-navy-900 dark:text-white sm:text-base">
                ANKESH INFRASTRUCTURE
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
                Build. Manage. Deliver.
              </div>
            </div>
          </Link>

          {/* Desktop Navigation with Mega Menus */}
          <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Primary navigation">
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("services")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button className="flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-navy-800">
                Services <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
              {openMenu === "services" && (
                <div className="absolute left-0 top-full w-[520px] rounded-xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-charcoal-700 dark:bg-charcoal-900">
                  <div className="grid grid-cols-2 gap-2.5 text-sm">
                    <Link href="/services" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold text-navy-900 dark:text-white">All Turnkey Services</div>
                      <div className="text-xs text-slate-500">End-to-end project coordination</div>
                    </Link>
                    <Link href="/architecture" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold text-navy-900 dark:text-white">Architecture & 3D Design</div>
                      <div className="text-xs text-slate-500">Concept plans & BIM visualization</div>
                    </Link>
                    <Link href="/engineering" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold text-navy-900 dark:text-white">Engineering Coordination</div>
                      <div className="text-xs text-slate-500">Qualified structural & MEP review</div>
                    </Link>
                    <Link href="/construction" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold text-navy-900 dark:text-white">Construction Management</div>
                      <div className="text-xs text-slate-500">Site monitoring, quality & safety</div>
                    </Link>
                    <Link href="/project-management" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold text-navy-900 dark:text-white">Project Management ERP</div>
                      <div className="text-xs text-slate-500">21-stage lifecycle governance</div>
                    </Link>
                    <Link href="/finance-assistance" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold text-navy-900 dark:text-white">Finance Documentation</div>
                      <div className="text-xs text-slate-500">Loan checklists & bank coordination</div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("sectors")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button className="flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-navy-800">
                Industries <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
              {openMenu === "sectors" && (
                <div className="absolute left-0 top-full w-[440px] rounded-xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-charcoal-700 dark:bg-charcoal-900">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <Link href="/industries/petrol-pump" className="rounded-lg bg-gold-500/10 p-2.5 hover:bg-gold-500/20">
                      <div className="font-semibold text-gold-600 dark:text-gold-400">Petrol Pump Projects</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Flagship specialized workflow</div>
                    </Link>
                    <Link href="/industries/commercial" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold">Commercial Buildings</div>
                      <div className="text-xs text-slate-500">Retail, offices & plazas</div>
                    </Link>
                    <Link href="/industries/residential" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold">Residential Projects</div>
                      <div className="text-xs text-slate-500">Custom homes & developments</div>
                    </Link>
                    <Link href="/industries/industrial" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold">Industrial Infrastructure</div>
                      <div className="text-xs text-slate-500">PEB sheds & warehouses</div>
                    </Link>
                    <Link href="/interiors" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold">Interior Projects</div>
                      <div className="text-xs text-slate-500">Corporate & retail fit-outs</div>
                    </Link>
                    <Link href="/projects" className="rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-navy-800">
                      <div className="font-semibold">Project Portfolio</div>
                      <div className="text-xs text-slate-500">Live & conceptual templates</div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/studio-3d"
              className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-gold-500/30 bg-gold-500/15 px-3.5 text-sm font-semibold text-gold-700 transition hover:bg-gold-500/25 dark:text-gold-400"
            >
              <Box className="h-4 w-4" /> 3D Studio
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("company")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button className="flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-navy-800">
                Company <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
              {openMenu === "company" && (
                <div className="absolute left-0 top-full w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-charcoal-700 dark:bg-charcoal-900">
                  <Link href="/about" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">About Us</Link>
                  <Link href="/founder" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">Founder & CEO</Link>
                  <Link href="/team" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">Departments & Leadership</Link>
                  <Link href="/vendor-registration" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">Vendor Registration</Link>
                  <Link href="/careers" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">Careers</Link>
                  <Link href="/insights" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">Blog & Insights</Link>
                  <Link href="/contact" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800">Contact Us</Link>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Controls (Uniform height, clean margins, zero crowding) */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:border-gold-500/50 dark:border-charcoal-700 dark:text-slate-300 xl:flex"
              aria-label="Search platform"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] dark:bg-navy-800">Ctrl K</kbd>
            </button>

            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-charcoal-700 dark:text-slate-300 dark:hover:bg-navy-800"
              aria-label="Toggle color theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-gold-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/quote"
              className="hidden h-9 items-center justify-center whitespace-nowrap rounded-lg bg-gold-500 px-4 text-xs font-bold text-navy-950 shadow-sm transition hover:bg-gold-400 sm:inline-flex"
            >
              Get a Quote
            </Link>

            <Link
              href={portalHref}
              className="hidden h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-navy-800 bg-navy-900 px-4 text-xs font-semibold text-white transition hover:bg-navy-800 dark:border-gold-500/40 sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-gold-400" />
              {user ? "ERP Portal" : "Portal Login"}
            </Link>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 dark:border-charcoal-700 dark:text-slate-200 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-charcoal-800 dark:bg-navy-950 lg:hidden">
            <div className="grid gap-2 text-sm">
              <Link href="/studio-3d" onClick={() => setMobileOpen(false)} className="rounded-lg bg-gold-500/15 px-3 py-2.5 font-semibold text-gold-500">
                3D Petrol Pump Design Studio
              </Link>
              <Link href="/industries/petrol-pump" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-navy-800">
                Petrol Pump Projects
              </Link>
              <Link href="/services" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-navy-800">
                Services & Capabilities
              </Link>
              <Link href="/vendor-registration" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-navy-800">
                Vendor Registration
              </Link>
              <Link href="/quote" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-navy-800">
                Get a Quote
              </Link>
              <Link href={portalHref} onClick={() => setMobileOpen(false)} className="btn-primary mt-2">
                {user ? "Open ERP Portal" : "Portal Login"}
              </Link>
            </div>
          </div>
        )}
      </header>
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
