<<<<<<< HEAD
# https-github.com-ankesh825-Ankesh-Infrastructure
=======
# Ankesh Infrastructure — AI-Powered Turnkey Enterprise Platform

**Tagline:** Build. Manage. Deliver.  
**Specialization:** Petrol Pump Turnkey Projects, Commercial Buildings, Residential Projects, Industrial Infrastructure, 3D Architecture Studio, and Enterprise ERP.

---

## Architecture Overview

- **Framework:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **3D & CAD Engines:** Three.js + React Three Fiber + Drei + `GLTFLoader` / `GLTFExporter` (`.glb`) + Multi-layer SVG 2D CAD/MEP Viewer
- **Database:** Prisma ORM (configured for SQLite local execution via `prisma/dev.db`; switch `provider = "postgresql"` and `DATABASE_URL` in `prisma/schema.prisma` / `.env` for PostgreSQL production deployment)
- **Authentication & Security:** `bcryptjs` password hashing, HTTP-only HS256 JWT session cookies (`jose`), server-side RBAC checks (`hasPermission`), Zod input validation, sliding-window rate limiting, JSON backup export (excluding password hashes), and immutable `AuditLog` tracking.
- **Module 23 AI Web Research:** `robots-parser` + SSRF private-IP blocking + `cheerio` public HTML extraction + URL deduplication + Founder verification queue.

---

## Quick Start

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

### Seeded Evaluation Accounts (Local Development)

- **Founder / CEO (`FOUNDER`):** `founder@ankeshinfrastructure.com` / `Founder@Ankesh2026!`
- **Sample Customer (`CUSTOMER`):** `client.sample@ankeshinfrastructure.com` / `DemoUser@2026!`
- **Sample Vendor (`VENDOR`):** `vendor.sample@ankeshinfrastructure.com` / `DemoUser@2026!`

> Change all default credentials and `AUTH_SECRET` in `.env` before deploying to production.

---

## Complete Module Inventory

### Active Modules
1. **Public Corporate Website (24 routes):** Sticky mega-menu header, `Ctrl+K` command palette, Dark/Light theme, DB-editable footer/settings, Quote & Contact CRM forms, Vendor Onboarding.
2. **3D Petrol Pump Design Studio (`/studio-3d`):** WebGL 3D fuel station with 6 architectural concepts (`MODERN`, `PREMIUM`, `MINIMALIST`, `HIGHWAY`, `URBAN`, `COMPACT`), 8 camera presets + 360° orbit, exploded architectural layers, Wireframe/Transparent/Cutaway modes, Day/Night lighting, `.glb`/`.gltf` import & `.glb` export, PNG screenshot, PDF sheet print, concept comparison, and DB revision verification gates.
3. **2D CAD & MEP Layout Viewer (`/portal/drawings`):** Interactive SVG floor/site plan with zoom, discipline layer toggles, SVG/PDF export, and conceptual warning watermark.
4. **Founder Control Center (`/portal/founder`):** Real DB metrics, CRM enquiry qualification & conversion to 21-stage project, 12-department leadership assignments (vacant seats supported), Vendor verification approval queue, and Grounded AI Business Assistant.
5. **21-Stage Project Lifecycle Engine (`/portal/projects`):** Inquiry through Maintenance with stage ownership, approvals, overdue flags, Gantt Timeline, Kanban Tasks, and Risk Register.
6. **BOQ & Estimation Engine (`/portal/boq`):** Editable item rates with explicit rate-source & verification tracking, overhead/contingency/profit/tax math, and printable quotation sheets.
7. **Procurement, Quotations, POs & Inventory (`/portal/procurement`):** Purchase requests, verified-vendor-only POs, quotation comparison, and atomic warehouse stock ledger.
8. **Contracts & Document Control Center (`/portal/documents`):** Versioned documents, expiry tracking, search, 6-stage drawing approval gates, and Founder contract approval.
9. **Finance, Invoices & Double-Entry GL (`/portal/finance`, `/portal/accounting`):** Auditable invoices, recorded payments, balanced double-entry journals, Chart of Accounts, and live P&L + Balance Sheet statements.
10. **Construction Site & Assets ERP (`/portal/site`, `/portal/assets`):** Daily progress reports, quality/safety inspections, and machinery/vehicle allocation.
11. **HR, Attendance, Leave & Payroll Register (`/portal/hr`):** Employee onboarding with RBAC roles, attendance logs, leave approvals, and monthly payroll register CSV export.
12. **Compliance, Support, Financing & Knowledge SOPs (`/portal/compliance`, `/portal/support`, `/portal/knowledge`):** Expiry tracking, customer tickets, lender document checklists, and Founder-approved official SOPs.
13. **Executive BI, GIS/Sustainability, Automation & AI Research (`/portal/analytics`, `/portal/gis`, `/portal/automations`, `/portal/research`, `/portal/notifications`, `/portal/settings`):** Live BI & CSV/PDF reports, preliminary solar/rainwater/EV sizing, Founder automation rules, Module 23 public-web research agent, internal notifications, audit logs, and DB JSON backup export.

### External-Provider Roadmap Items
- External banking/UPI disbursement APIs, WhatsApp Business webhook integration, legally binding third-party e-signature providers, and drone photogrammetry / IoT sensor telemetry remain marked as `ROADMAP` in `MODULE_STATUS_MATRIX`.
>>>>>>> dc8fe71 (chore(phase-0): baseline repository with Phase 0 audit and owner inputs)
