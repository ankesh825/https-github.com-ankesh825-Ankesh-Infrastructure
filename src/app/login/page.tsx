"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { ArchitecturalVisual } from "@/components/visuals/ArchitecturalVisual";

type PortalTab = "FOUNDER" | "STAFF" | "CUSTOMER" | "VENDOR";

const PORTAL_META: Record<
  PortalTab,
  {
    label: string;
    title: string;
    subtitle: string;
    cta: string;
    icon: React.ComponentType<{ className?: string }>;
    highlights: string[];
  }
> = {
  FOUNDER: {
    label: "Founder / CEO",
    title: "Executive Command Console",
    subtitle: "Company-wide authority across 12 departments, contracts, GL accounting, and AI research.",
    cta: "Sign In to Founder Console",
    icon: ShieldCheck,
    highlights: [
      "Full 21-Stage Project & Department Oversight",
      "Contract, Vendor & AI Research Approval Authority",
      "Immutable Audit Trail & Encrypted-Safe Backups",
    ],
  },
  STAFF: {
    label: "Staff & Engineers",
    title: "Engineering & Project ERP",
    subtitle: "Workspace for Architects, Engineers, Project Managers, Estimators, and Site Supervisors.",
    cta: "Sign In to Staff Workspace",
    icon: Users,
    highlights: [
      "3D Petrol Pump Studio & 2D CAD Layout Verification",
      "BOQ Rate Schedules, DPR Site Logs & QC Inspections",
      "Role-Scoped Task Kanban & Risk Registers",
    ],
  },
  CUSTOMER: {
    label: "Customer",
    title: "Client Experience Portal",
    subtitle: "Tenant-isolated project tracking for landowners, investors, and enterprise clients.",
    cta: "Sign In to Client Portal",
    icon: UserCheck,
    highlights: [
      "Live 21-Stage Project Milestones & Timelines",
      "Conceptual 3D Station Review & Change Feedback",
      "Invoices, Payment Status & Direct Support Tickets",
    ],
  },
  VENDOR: {
    label: "Vendor / Partner",
    title: "Supplier & Contractor Desk",
    subtitle: "Portal for PEB fabricators, civil contractors, MEP partners, and material suppliers.",
    cta: "Sign In to Vendor Portal",
    icon: Truck,
    highlights: [
      "Business Verification & Compliance Credential Status",
      "Open RFQ Bidding & Commercial Quotation Submission",
      "Purchase Order Tracking & Delivery Confirmation",
    ],
  },
};

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<PortalTab>("FOUNDER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = PORTAL_META[tab];
  const MetaIcon = meta.icon;

  const submitLogin = async (targetEmail: string, targetPass: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
      } else {
        const roles: string[] = data.user.roles || [];
        if (roles.includes("CUSTOMER")) router.push("/portal/customer");
        else if (roles.includes("VENDOR") || roles.includes("CONTRACTOR")) router.push("/portal/vendor");
        else router.push("/portal/founder");
        router.refresh();
      }
    } catch {
      setError("Network error while authenticating.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50 dark:bg-navy-950">
      {/* Left: Full-Height Architectural Visual & Security Showcase */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <ArchitecturalVisual variant="station" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/75 to-navy-950/55" />

        {/* Top Brand Crest */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900/90 text-gold-400 ring-1 ring-gold-500/50 backdrop-blur">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-tight">ANKESH INFRASTRUCTURE</div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
              Build. Manage. Deliver.
            </div>
          </div>
        </div>

        {/* Dynamic Workspace Brief */}
        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400 backdrop-blur">
            <MetaIcon className="h-3.5 w-3.5" /> {meta.label} Gateway
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight">
            {meta.title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">{meta.subtitle}</p>
          <ul className="space-y-2.5 pt-2">
            {meta.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-400" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Governance Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span>Server-Enforced 14-Role RBAC · Audit Logged</span>
          <span>Ankesh Infrastructure Operating System</span>
        </div>
      </div>

      {/* Right: Executive Sign-In Console */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-gold-500 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Website
          </Link>
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-charcoal-700 dark:text-slate-300 dark:hover:bg-navy-800"
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-gold-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6 py-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
              Sign in to your portal
            </h2>
            <p className="text-xs text-slate-500">
              Select your workspace role and enter your authorized credentials.
            </p>
          </div>

          {/* 4-Pill Workspace Switcher */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-200/70 p-1.5 dark:bg-navy-900 sm:grid-cols-4">
            {(Object.keys(PORTAL_META) as PortalTab[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  tab === key
                    ? "bg-white text-navy-900 shadow-sm dark:bg-gold-500 dark:text-navy-950"
                    : "text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {key === "FOUNDER" ? "Founder" : key === "STAFF" ? "Staff" : key === "CUSTOMER" ? "Customer" : "Vendor"}
              </button>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-500">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitLogin(email, password);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Corporate / Registered Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  required
                  type="email"
                  className="input-field pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ankeshinfrastructure.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  required
                  type={showPass ? "text" : "password"}
                  className="input-field pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-gold h-11 w-full text-sm">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {meta.cta}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Onboarding Links */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Link
              href="/register"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-slate-700 transition hover:border-gold-500 dark:border-charcoal-800 dark:bg-charcoal-900 dark:text-slate-200"
            >
              New Customer Sign Up
            </Link>
            <Link
              href="/vendor-registration"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-slate-700 transition hover:border-gold-500 dark:border-charcoal-800 dark:bg-charcoal-900 dark:text-slate-200"
            >
              Vendor Onboarding
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} Ankesh Infrastructure</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-gold-500">Privacy</Link>
            <Link href="/terms" className="hover:text-gold-500">Terms</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
