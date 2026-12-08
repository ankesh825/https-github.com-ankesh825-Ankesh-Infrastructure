"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Box,
  Building2,
  Calculator,
  ClipboardCheck,
  Compass,
  FileText,
  FolderKanban,
  Globe,
  HardHat,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  Moon,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sun,
  Truck,
  UserCheck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

interface UserInfo {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

const NAV_ITEMS = [
  { href: "/portal/founder", label: "Founder Control", icon: ShieldCheck, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "DEPT_HEAD", "SALES_EXECUTIVE", "ENGINEER", "ARCHITECT", "FINANCE_MANAGER", "PROCUREMENT_MANAGER"] },
  { href: "/portal/analytics", label: "Business Intelligence", icon: BarChart3, roles: ["FOUNDER", "OPERATIONS_MANAGER", "FINANCE_MANAGER", "PROJECT_MANAGER"] },
  { href: "/portal/projects", label: "21-Stage Projects", icon: FolderKanban, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "DEPT_HEAD", "ENGINEER", "ARCHITECT", "SITE_MANAGER", "CUSTOMER"] },
  { href: "/portal/boq", label: "BOQ & Estimation", icon: Calculator, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "FINANCE_MANAGER", "ENGINEER", "CUSTOMER"] },
  { href: "/portal/documents", label: "Contracts & Docs", icon: FileText, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "ENGINEER", "ARCHITECT", "CUSTOMER"] },
  { href: "/portal/procurement", label: "Procurement & Stock", icon: ShoppingCart, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROCUREMENT_MANAGER", "PROJECT_MANAGER"] },
  { href: "/portal/site", label: "Site Diary & QC", icon: HardHat, roles: ["FOUNDER", "OPERATIONS_MANAGER", "SITE_MANAGER", "PROJECT_MANAGER", "ENGINEER"] },
  { href: "/portal/assets", label: "Assets & Equipment", icon: Wrench, roles: ["FOUNDER", "OPERATIONS_MANAGER", "SITE_MANAGER", "PROJECT_MANAGER"] },
  { href: "/portal/facility", label: "Facility & Maintenance", icon: ShieldCheck, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "SITE_MANAGER", "CUSTOMER"] },
  { href: "/portal/finance", label: "Invoices & Payments", icon: Landmark, roles: ["FOUNDER", "FINANCE_MANAGER", "OPERATIONS_MANAGER", "CUSTOMER"] },
  { href: "/portal/accounting", label: "GL & Statements", icon: BookOpen, roles: ["FOUNDER", "FINANCE_MANAGER"] },
  { href: "/portal/compliance", label: "Compliance Tracking", icon: ClipboardCheck, roles: ["FOUNDER", "OPERATIONS_MANAGER", "ENGINEER", "SITE_MANAGER"] },
  { href: "/portal/hr", label: "HR & Employees", icon: Users, roles: ["FOUNDER", "HR_MANAGER", "OPERATIONS_MANAGER"] },
  { href: "/portal/knowledge", label: "Knowledge & SOPs", icon: BookMarked, roles: ["ALL"] },
  { href: "/portal/notifications", label: "Inbox & Comms", icon: Bell, roles: ["ALL"] },
  { href: "/portal/support", label: "Support & Financing", icon: LifeBuoy, roles: ["FOUNDER", "OPERATIONS_MANAGER", "SALES_EXECUTIVE", "FINANCE_MANAGER", "CUSTOMER"] },
  { href: "/portal/research", label: "AI Web Research", icon: Globe, roles: ["FOUNDER", "OPERATIONS_MANAGER"] },
  { href: "/portal/automations", label: "Automation Engine", icon: Zap, roles: ["FOUNDER"] },
  { href: "/portal/customer", label: "Customer Portal", icon: UserCheck, roles: ["CUSTOMER", "FOUNDER"] },
  { href: "/portal/vendor", label: "Vendor Portal", icon: Truck, roles: ["VENDOR", "CONTRACTOR", "FOUNDER", "PROCUREMENT_MANAGER"] },
  { href: "/portal/drawings", label: "2D CAD & MEP Plans", icon: Compass, roles: ["ALL"] },
  { href: "/portal/gis", label: "GIS & Sustainability", icon: MapPin, roles: ["FOUNDER", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "ENGINEER", "ARCHITECT"] },
  { href: "/studio-3d", label: "3D Design Studio", icon: Box, roles: ["ALL"] },
  { href: "/portal/settings", label: "Admin & Audit Logs", icon: Settings, roles: ["FOUNDER"] },
];

export function PortalShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950 text-sm text-slate-300">
        Verifying session & RBAC permissions...
      </div>
    );
  }

  if (!user) return null;

  const visibleNav = NAV_ITEMS.filter(
    (item) =>
      item.roles.includes("ALL") ||
      user.roles.includes("FOUNDER") ||
      item.roles.some((r) => user.roles.includes(r))
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-navy-950">
      {/* Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-charcoal-800 dark:bg-charcoal-950 lg:flex">
        <div className="border-b border-slate-200 p-4 dark:border-charcoal-800">
          <Link href="/" className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-gold-500" />
            <div>
              <div className="font-display text-sm font-bold">ANKESH INFRA</div>
              <div className="text-[10px] uppercase tracking-widest text-gold-500">Enterprise ERP</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-navy-900 text-gold-400 dark:bg-gold-500/15"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-charcoal-800 space-y-2">
          <div className="rounded-lg bg-slate-100 p-2.5 dark:bg-navy-900">
            <div className="text-xs font-bold truncate">{user.name}</div>
            <div className="text-[10px] text-slate-500 truncate">{user.email}</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {user.roles.map((r) => (
                <span key={r} className="rounded bg-gold-500/20 px-1.5 py-0.5 text-[9px] font-bold text-gold-500">
                  {r}
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={toggleTheme} className="btn-secondary flex-1 py-1.5 text-xs">
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <button onClick={handleLogout} className="btn-secondary flex-1 py-1.5 text-xs text-red-500">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4 dark:border-charcoal-800 dark:bg-charcoal-950">
          <div>
            <h1 className="font-display text-xl font-bold text-navy-900 dark:text-white">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <Link href="/" className="btn-secondary py-1.5 px-3 text-xs">
              <LayoutDashboard className="h-3.5 w-3.5" /> Public Site
            </Link>
            <button onClick={handleLogout} className="btn-secondary py-1.5 px-3 text-xs text-red-500">
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
