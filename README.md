<div align="center">

<!-- Repository Banner -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0B1120,50:1E3A8A,100:D4AF37&height=200&section=header&text=Ankesh%20Infrastructure%20Platform&fontSize=38&fontColor=F8FAFC&animation=fadeIn&fontAlignY=38&desc=Build.%20Manage.%20Deliver.%20%E2%80%94%20Turnkey%20Infrastructure%20%26%203D%20ERP&descAlignY=58&descSize=16" alt="Ankesh Infrastructure Platform Banner" />

# Ankesh Infrastructure Platform

**Turnkey Petrol Pump, Commercial, Industrial (PEB) & Residential Infrastructure Management**  
*Single-Window Public Lead Engine · Interactive 3D WebGL Studio · 21-Stage Enterprise ERP*

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.6.0-D4AF37?style=for-the-badge" alt="Version 1.6.0" />
  <img src="https://img.shields.io/badge/Next.js-14.2.35-0B1120?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 14.2.35" />
  <img src="https://img.shields.io/badge/React-18.3.1-0B1120?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 18.3.1" />
  <img src="https://img.shields.io/badge/TypeScript-5.7.2-0B1120?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript 5.7.2" />
  <img src="https://img.shields.io/badge/Prisma-5.22.0-0B1120?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 5.22.0" />
  <img src="https://img.shields.io/badge/Three.js-0.170.0-0B1120?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js 0.170.0" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4.17-0B1120?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 3.4.17" />
  <img src="https://img.shields.io/badge/Vitest-14%2F14_Passing-16A34A?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 14/14 Passing" />
</p>

[Features](#-key-features) •
[Architecture](#-system-architecture) •
[Installation](#-installation--local-setup) •
[API Reference](#-api-documentation) •
[Modules](#-important-modules--lifecycle-governance) •
[Deployment](DEPLOYMENT.md)

</div>

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [Demo Media & Live Route Matrix](#-demo-media--live-route-matrix)
4. [Technology Stack](#-technology-stack)
5. [System Architecture](#-system-architecture)
6. [Project Folder Structure](#-project-folder-structure)
7. [Installation & Local Setup](#-installation--local-setup)
8. [Environment Variables Configuration](#-environment-variables-configuration)
9. [Running Locally & With Docker](#-running-locally--with-docker)
10. [API Documentation](#-api-documentation)
11. [Usage Instructions](#-usage-instructions)
12. [Important Modules & Lifecycle Governance](#-important-modules--lifecycle-governance)
13. [Verification, Testing & Benchmarks](#-verification-testing--benchmarks)
14. [Future Improvements (Roadmap)](#-future-improvements-roadmap)
15. [Contribution Guidelines](#-contribution-guidelines)
16. [License](#-license)
17. [Author & Contact](#-author--contact)

---

## 🎯 Project Overview

**Ankesh Infrastructure Platform** (`ankesh-infrastructure-platform` v`1.6.0`) is a full-stack **Next.js 14 App Router** web platform and enterprise operations ERP engineered for **Ankesh Infrastructure** (Founder & CEO: **Ankesh Diwakar**).

The platform specializes in **turnkey Petrol Pump / Fuel & EV Station development** alongside Commercial, Industrial (PEB), Residential, and Interior builds—combining:

- **High-Converting Public Website (`27` public App Router pages):** Technical SEO metadata, investor guides, interactive plot/cost estimation, multi-step lead capture with UTM tracking, and a gated readiness checklist lead magnet.
- **Interactive 3D Design Studio (`/studio-3d`):** Browser-native WebGL architectural visualization built with Three.js and `@react-three/fiber`.
- **Role-Based Enterprise ERP (`24` portal routes & `38` API handlers):** Full execution governance across **21 project lifecycle stages**, **12 organizational departments**, **14 RBAC roles**, BOQ costing, procurement/inventory, double-entry accounting, HR/payroll, compliance tracking, and SSRF-safe AI web research.
- **Strict Regulatory Honesty:** Conceptual 3D massing, estimators, GIS sizing, and financing checklists remain clearly separated from licensed **PESO**, structural, **NHAI/PWD**, **Fire NOC**, **PCB**, and regulated bank approvals.

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🌐 Public Website, SEO &amp; Lead Engine</h3>
      <ul>
        <li><strong>Multi-Step Quote Wizard (<code>/quote</code>):</strong> Captures project category, plot area/location, scope/budget, DPDP consent, honeypot (<code>_hp</code>), optional Cloudflare Turnstile verification, and UTM attribution (<code>utmSource</code>, <code>utmMedium</code>, <code>utmCampaign</code>, <code>landingPage</code>, <code>referrer</code>).</li>
        <li><strong>Lead Magnet (<code>/insights</code>):</strong> Gated <strong>21-Point Petrol Pump Project Readiness Checklist</strong> download unlocked upon verified enquiry submission.</li>
        <li><strong>SEO &amp; Structured Data:</strong> Unique titles (&le; 60 chars), descriptions, canonical URLs, dynamic Open Graph PNG (<code>opengraph-image.tsx</code>), <code>sitemap.xml</code>, <code>robots.txt</code>, <code>noindex</code> on auth/portal pages, and JSON-LD (<code>Organization</code>, <code>FAQPage</code>, <code>Article</code>).</li>
        <li><strong>Consent-First Analytics &amp; Contact Bar:</strong> Bottom-left DPDP consent banner gating optional GA4/Clarity scripts, plus env-driven click-to-call &amp; WhatsApp quick actions (<code>FloatingContactBar.tsx</code>).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🏗️ 3D Station Studio &amp; Enterprise ERP</h3>
      <ul>
        <li><strong>WebGL 3D Studio (<code>/studio-3d</code>):</strong> 6 architectural concepts (<code>MODERN</code>, <code>PREMIUM</code>, <code>MINIMALIST</code>, <code>HIGHWAY</code>, <code>URBAN</code>, <code>COMPACT</code>), 8 camera presets, 360&deg; orbit, exploded structural layers, Wireframe/Cutaway modes, Day/Night lighting, <code>.glb</code>/<code>.gltf</code> import &amp; <code>.glb</code> export, and <code>frameloop="demand"</code> optimization.</li>
        <li><strong>Founder Command Center (<code>/portal/founder</code>):</strong> Live DB metrics, UTM-tagged CRM leads, one-click enquiry-to-project conversion, 12-department headship assignment, vendor approval queue, and Grounded AI Assistant.</li>
        <li><strong>21-Stage Governance &amp; BI:</strong> Stage approvals, Gantt &amp; Kanban tasks, risk register, rate-attributed BOQ, procurement &amp; stock ledger, double-entry GL (P&amp;L + Balance Sheet), HR attendance/leave/payroll CSV, and Module 23 SSRF-safe web research.</li>
      </ul>
    </td>
  </tr>
</table>

### Security Controls
- **Per-Handler RBAC & Tenant Isolation:** Every `/api/portal/*` route validates `getSessionUser()`, `hasPermission()`, and record ownership directly inside the route handler.
- **Session & Login Hardening:** HS256 JWT sessions (`jose`) in `httpOnly`, `SameSite=Lax`, TLS-aware cookies; fail-fast `AUTH_SECRET` length/placeholder check in `NODE_ENV=production`; `bcryptjs` password hashing; sliding-window IP rate limits and progressive failed-login lockouts (`src/lib/rate-limit.ts`).
- **Input & HTTP Protection:** CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` in `next.config.mjs`; `readSafeJson()` safe body parser (`400` on malformed JSON); `isSafeHttpOrRelativeUrl()` & `sanitizeFileName()` upload/link guards (`src/lib/security.ts`).

---

## 🖥️ Demo Media & Live Route Matrix

> Static UI screenshots are not committed inside the repository. The local corporate hero media asset is stored at [`public/videos/ankesh-corporate-intro-16x9.mp4`](public/videos/ankesh-corporate-intro-16x9.mp4) and lazy-loads only on capable desktop connections.

When running locally (`http://localhost:3000`), inspect every subsystem across these routes:

| Area | Live Route(s) | Purpose |
| :--- | :--- | :--- |
| **Corporate Home & Estimator** | `/` | Hero overview, Plan → Handover outcomes, interactive station cost estimator, FAQ, 21-stage explorer |
| **Services & Sectors** | `/services`, `/industries/petrol-pump`, `/industries/commercial`, `/industries/industrial`, `/industries/residential`, `/interiors`, `/architecture`, `/engineering`, `/construction`, `/project-management`, `/finance-assistance` | Turnkey capabilities, industry positioning, and bank documentation support |
| **Investor Guides & Checklist** | `/insights`, `/guides/petrol-pump-cost-breakdown`, `/guides/petrol-pump-plot-size-requirements`, `/guides/peso-fire-noc-approval-process`, `/guides/ev-charging-cstore-integration` | 900+ word planning guides, JSON-LD `Article` metadata, and gated 21-point checklist download |
| **3D Studio & Quote Engine** | `/studio-3d`, `/quote`, `/contact`, `/projects` | WebGL petrol pump visualizer, 4-step quote wizard, reference station typologies |
| **Auth & Onboarding (`noindex`)** | `/login`, `/register`, `/vendor-registration` | Tabbed portal sign-in, client signup, and vendor verification registration |
| **Enterprise ERP (`noindex`)** | `/portal/founder`, `/portal/projects`, `/portal/boq`, `/portal/finance`, `/portal/accounting`, `/portal/procurement`, `/portal/hr`, `/portal/analytics`, `/portal/research`, `/portal/settings` | Full internal & isolated customer/vendor dashboards (`24` portal routes total) |

---

## 🛠️ Technology Stack

| Category | Packages & Versions (from `package.json`) |
| :--- | :--- |
| **Core Framework** | `next@^14.2.35`, `react@^18.3.1`, `react-dom@^18.3.1`, `typescript@^5.7.2` |
| **Styling & UI** | `tailwindcss@^3.4.17`, `autoprefixer@^10.4.20`, `postcss@^8.4.49`, `lucide-react@^0.468.0` |
| **3D Visualization** | `three@^0.170.0`, `@react-three/fiber@^8.17.10`, `@react-three/drei@^9.117.3` |
| **Database & ORM** | `prisma@^5.22.0`, `@prisma/client@^5.22.0` (`SQLite` local dev, `PostgreSQL` prod-ready) |
| **Auth, Security & Validation** | `jose@^5.9.6`, `bcryptjs@^2.4.3`, `zod@^3.24.1` |
| **Web Research Crawler** | `robots-parser@^3.0.1`, `cheerio@^1.0.0` |
| **Testing & Tooling** | `vitest@^2.1.8`, `tsx@^4.19.2`, `eslint@^8.57.1`, `eslint-config-next@^14.2.35` |

---

## 🏛️ System Architecture

```mermaid
flowchart LR
  Visitor["Public Visitor / Investor"] --> PublicUI["Next.js App Router\n(27 Public Pages, SSR/ISR, SEO & JSON-LD)"]
  Designer["Planner / Architect"] --> Studio3D["/studio-3d\nThree.js + R3F WebGL\n(frameloop='demand')"]
  Staff["Founder / Staff / Customer / Vendor"] --> PortalUI["/portal/* (24 Views)\nRole-Isolated ERP Console"]

  PublicUI --> PublicAPI["Public & Auth APIs\n(/api/public/*, /api/auth/*, /api/health)"]
  Studio3D --> PortalAPI
  PortalUI --> PortalAPI["28 Portal APIs (/api/portal/*)\nHS256 JWT + Per-Handler RBAC + readSafeJson + Zod"]

  PublicAPI --> Security["src/lib Security Layer\nRate Limit, Lockout, SSRF Guard, AuditLog"]
  PortalAPI --> Security
  Security --> Prisma["Prisma ORM (53 Models, 60+ FK Indexes)"]

  Prisma --> DB[("SQLite (Dev) / PostgreSQL (Prod)")]
  PublicAPI -. "Optional (Env-Gated)" .-> Resend["Resend Email & Turnstile"]
  PublicUI -. "Consent-Gated" .-> Analytics["GA4 & Microsoft Clarity"]
  PortalAPI --> Crawler["Module 23 Research Engine\nrobots-parser + cheerio"]
```

---

## 📁 Project Folder Structure

```text
ankesh-infrastructure-platform/
├── prisma/
│   ├── schema.prisma               # 53 models, 60+ FK indexes, SQLite dev / PostgreSQL compatible
│   ├── seed.ts                     # Seeds 14 RBAC roles, 20 permissions, 12 depts, sample accounts
│   └── dev.db                      # Local SQLite database (generated locally, gitignored)
├── public/
│   └── videos/
│       └── ankesh-corporate-intro-16x9.mp4
├── scripts/
│   ├── research_worker.py          # Auxiliary research helper
│   ├── validate-all.ps1 / .sh      # Master repository validation runner
│   ├── validate-encoding.ps1 / .sh # PowerShell 5.1 BOM/parse verification
│   ├── validate-skills.ps1 / .sh   # .agents/skills structure validator
│   ├── validate-templates.ps1/.sh  # .gsd/templates validator
│   └── validate-workflows.ps1/.sh  # .agent/workflows validator
├── src/
│   ├── app/
│   │   ├── api/                    # 38 Route Handlers (auth, health, public, portal)
│   │   ├── guides/                 # 4 long-form petrol pump planning guides (Article JSON-LD)
│   │   ├── industries/             # petrol-pump, commercial, residential, industrial
│   │   ├── portal/                 # 24 authenticated RBAC ERP views + dynamic project/[id]
│   │   ├── studio-3d/              # Interactive 3D Petrol Pump Design Studio
│   │   ├── layout.tsx              # Root metadata, fonts, Organization JSON-LD, ConsentAnalytics
│   │   ├── opengraph-image.tsx     # Dynamic next/og PNG social preview
│   │   ├── robots.ts & sitemap.ts  # Search indexing rules & dynamic XML sitemap
│   │   └── page.tsx                # Customer-focused homepage
│   ├── components/
│   │   ├── analytics/              # ConsentAnalytics.tsx (DPDP cookie/script gating)
│   │   ├── forms/                  # EnquiryForm.tsx (4-step wizard), ReadinessChecklistMagnet.tsx
│   │   ├── home/                   # Estimator, FAQPage JSON-LD, LifecycleExplorer, Video
│   │   ├── layout/                 # Header, Footer, CommandPalette, FloatingContactBar, CapabilityView
│   │   ├── portal/                 # PortalShell.tsx
│   │   ├── studio3d/               # PetrolStationScene.tsx, HeroStationPreview.tsx
│   │   └── visuals/                # ArchitecturalVisual.tsx
│   └── lib/
│       ├── __tests__/              # 6 Vitest suites (14 passing tests)
│       ├── accounting.ts           # Balanced double-entry & financial math
│       ├── audit.ts                # Immutable AuditLog helper
│       ├── auth.ts                 # HS256 JWT (jose), bcrypt, cookies, RBAC checks
│       ├── boq.ts                  # BOQ subtotal, overhead, contingency, profit & GST math
│       ├── constants.ts            # 14 roles, 20 permissions, 12 depts, 21 stages, module matrix
│       ├── notifications-email.ts  # Optional Resend transactional email integration
│       ├── prisma.ts               # Prisma client singleton
│       ├── rate-limit.ts           # Sliding-window IP limiter + failed-login lockout
│       ├── research-engine.ts      # SSRF-safe public web research & Cheerio extractor
│       ├── security.ts             # readSafeJson, URL/filename sanitization, structured logging
│       ├── seo.ts                  # buildMetadata helper & SITE_URL
│       └── sustainability.ts       # Conceptual solar, rainwater & EV charger sizing
├── .env.example                    # Full environment template
├── AUDIT.md                        # Phase 0 baseline security, DB, SEO & Lighthouse audit
├── DEPLOYMENT.md                   # PostgreSQL migration & pg_dump/pg_restore runbook
├── docker-compose.yml              # PostgreSQL 16 + Next.js web container orchestration
├── Dockerfile                      # Multi-stage Node 20 Alpine build
├── FINAL_REPORT.md                 # End-to-end QA, security & before/after performance report
├── next.config.mjs                 # Security headers (CSP, HSTS, XFO, nosniff) & caching
├── OWNER_INPUTS.md                 # Pending real-world business details checklist
└── package.json                    # Scripts & dependencies
```

---

## ⚙️ Installation & Local Setup

### Prerequisites
- **Node.js `20.x`** or newer (`npm` included)
- Git

### Step-by-Step Setup
```bash
# 1. Clone the repository
git clone https://github.com/ankesh825/https-github.com-ankesh825-Ankesh-Infrastructure.git
cd https-github.com-ankesh825-Ankesh-Infrastructure

# 2. Install npm packages
npm install

# 3. Create your local environment file from template
cp .env.example .env

# 4. Generate Prisma client and push schema to SQLite (prisma/dev.db)
npx prisma generate
npm run db:push

# 5. Seed RBAC roles, permissions, 12 departments, and evaluation accounts
npm run db:seed
```

---

## 🔐 Environment Variables Configuration

Copy [`.env.example`](.env.example) to `.env`. For production PostgreSQL migrations and backups, follow [`DEPLOYMENT.md`](DEPLOYMENT.md).

| Variable | Required | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | **Yes** | `file:./dev.db` | SQLite file (local dev) or PostgreSQL URI in production |
| `AUTH_SECRET` | **Prod Yes** | `32+ char random string` | HS256 JWT signing key (startup fails fast in prod if default/short) |
| `COOKIE_SECURE` | Prod Yes | `"false"` (dev) / `"true"` (TLS) | Forces `Secure` flag on session cookie behind HTTPS |
| `NEXT_PUBLIC_APP_NAME` | No | `Ankesh Infrastructure` | Public app display name |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | `https://ankeshinfrastructure.com` | Canonical base URL for SEO tags, `sitemap.xml`, `robots.txt` |
| `RESEND_API_KEY` | No | `""` | Enables live Founder lead emails + visitor confirmation replies |
| `FOUNDER_NOTIFY_EMAIL` | No | `""` | Recipient inbox for `/quote` & checklist enquiries |
| `MAIL_FROM` | No | `Ankesh Infrastructure <noreply@...>` | Verified Resend sender header |
| `TURNSTILE_SECRET_KEY` | No | `""` | Enables server-side Cloudflare Turnstile check on `/api/public/enquiry` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No | `""` | Optional client widget site key |
| `NEXT_PUBLIC_OFFICE_PHONE` | No | `""` | Displays verified Click-to-Call link in floating bar |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | `""` | Displays verified prefilled WhatsApp link in floating bar |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | No | `""` | Consent-gated GA4 script (`G-...`) |
| `NEXT_PUBLIC_CLARITY_ID` | No | `""` | Consent-gated Microsoft Clarity tracking ID |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | `""` | Injects Google Search Console verification `<meta>` tag |
| `SENTRY_DSN` | No | `""` | Marks telemetry readiness inside `captureException()` logs |

---

## ▶️ Running Locally & With Docker

### Local Development Mode
```bash
npm run dev
```
Visit **`http://localhost:3000`**.

### Local Production Build & Server
```bash
npm run build
npm run start
```

### Docker Compose (`PostgreSQL 16 + Web`)
> Ensure `prisma/schema.prisma` sets `provider = "postgresql"` and update passwords/`AUTH_SECRET` inside [`docker-compose.yml`](docker-compose.yml) before running in shared environments.

```bash
docker compose up --build -d
```

### Local Evaluation Accounts (from `prisma/seed.ts`)
> **Important:** Rotate all passwords immediately via `/api/auth/change-password` before deploying anywhere beyond local development.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Founder / CEO** (`FOUNDER`) | `founder@ankeshinfrastructure.com` | `Founder@Ankesh2026!` |
| **Sample Customer** (`CUSTOMER`) | `client.sample@ankeshinfrastructure.com` | `DemoUser@2026!` |
| **Sample Vendor** (`VENDOR`) | `vendor.sample@ankeshinfrastructure.com` | `DemoUser@2026!` |

---

## 📡 API Documentation

All **38 Route Handlers** reside under `src/app/api/`. Public write routes enforce rate limits, and all `/api/portal/*` handlers verify authentication (`401`) and RBAC/ownership (`403`) on the server.

### Authentication & System Health
| Endpoint | Methods | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Database connectivity check (`SELECT 1`) & service status |
| `/api/auth/login` | `POST` | Public (Rate-Limited) | Authenticates user with lockout protection, sets `httpOnly` JWT cookie |
| `/api/auth/logout` | `POST` | Public | Clears `ankesh_session` cookie |
| `/api/auth/register` | `POST` | Public | Customer self-registration |
| `/api/auth/session` | `GET` | Public | Silent session check returning `200 { user }` or `{ user: null }` |
| `/api/auth/me` | `GET` | Authenticated | Strict session user endpoint (`401` if unauthenticated) |
| `/api/auth/change-password` | `POST` | Authenticated | Verifies old password, rotates hashed password |

### Public & CMS Endpoints
| Endpoint | Methods | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/public/enquiry` | `POST` | Public (Rate-Limited + Consent) | Validates quote/checklist lead, stores UTMs, optionally checks Turnstile & triggers Resend email |
| `/api/public/vendor-register` | `POST` | Public (Rate-Limited) | Registers new vendor/contractor into `PENDING` verification queue |
| `/api/public/settings` | `GET`, `PATCH` | Public `GET` / Founder `PATCH` | Reads or updates CMS company settings |

### Protected Enterprise Portal APIs (`/api/portal/*`)
| Endpoint | Methods | Key Permissions |
| :--- | :--- | :--- |
| `/api/portal/overview` | `GET` | Session required — Executive/role KPIs & alerts |
| `/api/portal/projects` | `GET`, `POST` | `projects:read`, `projects:write` — List/create 21-stage projects |
| `/api/portal/projects/[id]` | `GET` | `projects:write` / Founder / Ops Manager / Own Customer |
| `/api/portal/projects/[id]/phases` | `PATCH` | `projects:write` — Advance stages, approvals & activity log |
| `/api/portal/projects/[id]/tasks` | `POST` | `projects:write` — Create/update Kanban tasks & risk items |
| `/api/portal/enquiries` | `GET`, `PATCH` | `crm:read`, `crm:write` — Qualify, schedule, or convert lead to project |
| `/api/portal/departments` | `GET`, `PATCH` | `departments:manage` — View/assign 12 department heads |
| `/api/portal/vendors` | `GET`, `PATCH` | `vendors:read`, `vendors:approve` — Verify/reject vendors |
| `/api/portal/designs` | `GET`, `POST`, `PATCH` | `design:read`, `design:write`, `design:verify` — 3D revisions (customer-scoped) |
| `/api/portal/boq` | `GET`, `POST` | `boq:read`, `boq:write` — Rate-attributed BOQ line items & estimates |
| `/api/portal/procurement` | `GET`, `POST` | `vendors:read`, `vendors:approve`, `boq:write` — PRs, quotes, POs, warehouse inventory |
| `/api/portal/documents` | `GET`, `POST` | Authenticated / write guards — Contracts & versioned docs (`isSafeHttpOrRelativeUrl`) |
| `/api/portal/finance` | `GET`, `POST` | `finance:read`, `finance:write` — Invoices, payments, expenses |
| `/api/portal/accounting` | `GET`, `POST` | `finance:read`, `finance:write` — Double-entry GL journals, Chart of Accounts, P&L, Balance Sheet |
| `/api/portal/site` | `GET`, `POST` | `projects:read`, `projects:write` — Site DPRs & QHSE safety/quality checks |
| `/api/portal/assets` | `GET`, `POST`, `PATCH` | `projects:read`, `projects:write` — Equipment & fleet tracking |
| `/api/portal/hr` | `GET`, `POST`, `PATCH` | `departments:manage` / Founder — Employees, attendance, leave requests |
| `/api/portal/compliance` | `GET`, `POST`, `PATCH` | `compliance:read`, `compliance:write` — Statutory tracking records |
| `/api/portal/facility` | `GET`, `POST`, `PATCH` | `projects:read`, `projects:write` — Stage 21 warranties & maintenance |
| `/api/portal/tickets` | `GET`, `POST`, `PATCH` | Role/ticket-owner scoped — Client & vendor support desk |
| `/api/portal/knowledge` | `GET`, `POST` | Staff/Founder — SOP drafts & Founder-approved guides |
| `/api/portal/notifications` | `GET`, `POST`, `PATCH` | Session-scoped inbox (`isSafeHttpOrRelativeUrl` enforced) |
| `/api/portal/analytics` | `GET` | Founder / `projects:read` — Portfolio BI + Lead `enquiriesBySource` breakdown |
| `/api/portal/automations` | `GET`, `POST` | Founder / `projects:write` — Follow-up & alert rule execution |
| `/api/portal/research` | `GET`, `POST`, `PATCH` | `research:run`, `research:approve` — Module 23 public-web research agent |
| `/api/portal/assistant` | `POST` | Founder — Grounded read-only ERP Q&A assistant |
| `/api/portal/audit-logs` | `GET` | `audit:read` — Immutable security & change audit trail |
| `/api/portal/backup` | `GET` | Founder — Sanitized JSON database snapshot export |

---

## 🧭 Usage Instructions

1. **Public Lead Flow:**
   - Visit `/`, test the conceptual estimator (`InteractiveStationEstimator`), or explore `/guides/*` and unlock the 21-point Readiness Checklist on `/insights`.
   - Complete the 4-step wizard at `/quote` (optionally with `?utm_source=...&utm_campaign=...` query parameters) to test enquiry creation (`POST /api/public/enquiry`).
2. **Executive ERP Conversion Flow:**
   - Sign in at `/login` as `founder@ankeshinfrastructure.com`.
   - Inspect incoming leads with UTM badges inside `/portal/founder` and click **Convert to 21-Stage Project**.
   - Open `/portal/projects/[id]` to move stages through Engineering Review, Cost Estimation, Procurement, Construction, and Handover.
3. **3D Station Visualization:**
   - Open `/studio-3d`, switch architectural presets or lighting modes, import/export `.glb` scenes, and save design revisions to ERP projects when signed in.

---

## 🧩 Important Modules & Lifecycle Governance

- **14 RBAC Roles (`src/lib/constants.ts`):** `FOUNDER`, `OPERATIONS_MANAGER`, `DEPT_HEAD`, `PROJECT_MANAGER`, `ARCHITECT`, `ENGINEER`, `FINANCE_MANAGER`, `PROCUREMENT_MANAGER`, `SITE_MANAGER`, `HR_MANAGER`, `SALES_EXECUTIVE`, `CUSTOMER`, `VENDOR`, `CONTRACTOR`.
- **12 Functional Departments:** `ARCH`, `ENG`, `CONST`, `PMO`, `FIN`, `PROC`, `LEGAL`, `SALES`, `CRM`, `HR`, `TECH`, `QHSE`.
- **21-Stage Project Lifecycle:** `1. Inquiry` → `2. Lead Qualification` → `3. Consultation` → `4. Requirement Collection` → `5. Site Assessment` → `6. Feasibility Study` → `7. Concept Development` → `8. Architectural Planning` → `9. Engineering Review` → `10. Cost Estimation` → `11. Commercial Proposal` → `12. Negotiation` → `13. Contract Approval` → `14. Financial Assistance` → `15. Statutory Approval Tracking` → `16. Procurement` → `17. Construction` → `18. Quality Inspection` → `19. Testing & Commissioning` → `20. Final Handover` → `21. Maintenance`.

---

## 🧪 Verification, Testing & Benchmarks

### Verified Commands
| Command | Scope | Verified Result |
| :--- | :--- | :--- |
| `npm test` | Vitest (`6` suites: accounting, BOQ, sustainability, security, auth-rbac, research-safety) | **14 / 14 passing** |
| `npx tsc --noEmit` | Full TypeScript strict typecheck | **0 errors** |
| `npm run build` | Production build (`92` generated App Router routes) | **Clean build (`/` 119 kB, `/studio-3d` 110 kB First Load JS)** |
| `powershell -ExecutionPolicy Bypass -File scripts/validate-all.ps1` | Workflow, skill, subagent, template & PowerShell 5.1 encoding validators | **All 5 validators passed (0 errors)** |

### Measured Headless Lighthouse (`12.8.2`) Results
Full audit methodology and before/after comparisons are recorded in [`AUDIT.md`](AUDIT.md) and [`FINAL_REPORT.md`](FINAL_REPORT.md):

| Route | Preset | Performance | Accessibility | Best Practices | SEO | LCP | TBT |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Home) | Mobile | **96** | **96** | **96** | **100** | `2.6 s` | `10 ms` |
| `/` (Home) | Desktop | **100** | **96** | **96** | **100** | `0.6 s` | `0 ms` |
| `/quote` | Mobile | **98** | **96** | **96** | **100** | `2.3 s` | `0 ms` |
| `/insights` | Mobile | **98** | **100** | **96** | **100** | `2.3 s` | `0 ms` |
| `/services` | Mobile | **98** | **100** | **96** | **100** | `2.3 s` | `10 ms` |
| `/industries/petrol-pump` | Mobile | **98** | **96** | **96** | **100** | `2.3 s` | `10 ms` |
| `/studio-3d` | Mobile | **71** | **91** | **96** | **100** | `2.3 s` | `1,690 ms` *(down from 147,930 ms)* |

---

## 🗺️ Future Improvements (Roadmap)

Per `MODULE_STATUS_MATRIX` in `src/lib/constants.ts` and pending owner production items in [`OWNER_INPUTS.md`](OWNER_INPUTS.md):

- **External Integrations (`ROADMAP`):** Production banking/UPI disbursement APIs, WhatsApp Business API webhook automation, and legally binding third-party e-signature integration.
- **Digital Twin Extensions (`ROADMAP`):** Drone photogrammetry overlay and live IoT tank/site sensor telemetry after core field deployments.
- **Production Operations:** Switch `prisma/schema.prisma` to managed **PostgreSQL**, populate [`OWNER_INPUTS.md`](OWNER_INPUTS.md) (verified phone/address, real case studies/testimonials, Resend/Turnstile/GA4 keys), and review ESLint config (`.eslintrc.json`) for unattended CI linting (`npm run lint` currently prompts interactively without a committed config).

---

## 🤝 Contribution Guidelines

1. Fork the repository and branch from `main` (or current active feature branch):
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Keep server-side RBAC, Zod validation, `readSafeJson`, and regulatory/conceptual disclaimers intact across all changes.
3. Run verification checks before opening a Pull Request:
   ```bash
   npm test
   npx tsc --noEmit
   npm run build
   ```
4. Document any new environment variables in `.env.example` and avoid committing secrets, `.env`, or local `prisma/dev.db` files.

---

## 📄 License

This repository (`"private": true` in `package.json`) does **not** currently include an open-source `LICENSE` file. All rights remain reserved by **Ankesh Infrastructure / Ankesh Diwakar** unless a license is explicitly added.

---

## 👤 Author & Contact

- **Founder & CEO:** **Ankesh Diwakar**
- **GitHub:** [@ankesh825](https://github.com/ankesh825)
- **Repository:** [Ankesh Infrastructure Platform](https://github.com/ankesh825/https-github.com-ankesh825-Ankesh-Infrastructure)
- **Project Contact:** `contact@ankeshinfrastructure.com` *(Configure verified office phone, WhatsApp, and physical address via [`OWNER_INPUTS.md`](OWNER_INPUTS.md) or `/portal/settings`)*

> **Regulatory Notice:** Conceptual 3D models, BOQ estimates, GIS calculations, and bank checklists are preliminary planning tools only. Hazardous-area layouts, structural stability, **PESO**, **NHAI/PWD**, **Fire NOC**, **PCB**, and lending approvals remain solely with licensed professionals and statutory/financial authorities.

<div align="center">
  <img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0B1120,50:1E3A8A,100:D4AF37&height=90&section=footer" alt="Footer" />
</div>
