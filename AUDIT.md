# Ankesh Infrastructure Platform — Phase 0 Engineering, Security, SEO & Performance Audit

**Audit Date:** 2026-12-08  
**Branch / Repo State:** Workspace `c:\Users\satyaveer singh\Downloads\petrol_pump` (database backed up to `scratch/backups/phase0/dev.db.bak` & `schema.prisma.bak` before any Phase 1 edits).  
**Stack Baseline:** Next.js `14.2.35` (upgraded from `14.2.21`), React `18.3.1`, Prisma `5.22.0` (`SQLite` dev), Three.js `0.170.0` + `@react-three/fiber` `8.17.10`, `jose` `5.9.6`, `bcryptjs` `2.4.3`, `zod` `3.24.1`.

---

## 1. Automated Verification Baseline

| Check | Command | Result | Scope & Exact Observations |
| --- | --- | --- | --- |
| **TypeScript** | `npx tsc --noEmit` | PASS (`exit 0`) | Strict typecheck clean across all routes, lib helpers, and components. |
| **Unit Tests** | `vitest run` | PASS (`5/5` files, `10/10` tests) | Covers `accounting.test.ts`, `boq.test.ts`, `sustainability.test.ts`, `research-safety.test.ts`, `auth-rbac.test.ts`. No route-level rate-limit or auth HTTP tests yet. |
| **Production Build** | `npm run build` | PASS (`92/92` routes) | Next.js `14.2.35`; shared First Load JS `87.4 kB`, `/` `117 kB` First Load JS, `/studio-3d` `110 kB` (+ dynamic Three.js chunk). |
| **Broken Links** | Live crawl across `30` routes | `0` broken links | All internal `<Link href>` targets resolved with HTTP `< 400`. |
| **Unused Deps** | Dependency import scan | `0` unused prod deps | All packages in `package.json` `dependencies` are referenced in `src/`. |
| **Duplicate Components** | `src/components/**` inventory | `0` duplicates | `15` distinct focused components across `forms`, `home`, `layout`, `portal`, `studio3d`, `visuals`. |

---

## 2. Measured Lighthouse Results (Real Runs via Edge Headless)

| Page | Preset | Perf | A11y | Best Practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` (Home) | Mobile | **97** | 91 | 96 | 100 | `2.5 s` | `0 ms` | `0` |
| `/` (Home) | Desktop | **100** | 92 | 96 | 100 | `0.6 s` | `0 ms` | `0.02` |
| `/quote` | Mobile | **98** | 94 | 96 | 100 | `2.3 s` | `0 ms` | `0` |
| `/services` | Mobile | **98** | 100 | 96 | 100 | `2.2 s` | `10 ms` | `0` |
| `/industries/petrol-pump` | Mobile | **98** | 95 | 96 | 100 | `2.3 s` | `50 ms` | `0` |
| `/studio-3d` | Mobile | **68** | 86 | 93 | 100 | `2.2 s` | `147,930 ms` | `0` |

### Key Lighthouse Audit Findings
- **`errors-in-console` on every public route:** `SiteHeader.tsx` calls `GET /api/auth/me` for anonymous visitors, which returns HTTP `401` and logs a Chromium console error on all public pages.
- **Accessibility (`A11y`) deductions:**
  - `/` (`91`): Form range slider in `InteractiveStationEstimator.tsx` lacks explicit `aria-label` / `<label>` association; `color-contrast` fails on muted subtle text elements.
  - `/quote` (`94`): `<select>` in `EnquiryForm.tsx` lacks an associated `<label htmlFor>` (`select-name`), plus `heading-order` skips a heading level.
  - `/studio-3d` (`86`): `frameloop="always"` in `PetrolStationCanvas` causes continuous GPU/software frame ticks (`147,930 ms` TBT under mobile CPU throttling), plus missing input labels (`label`), `color-contrast`, small touch targets (`target-size`), and small `< 12px` labels (`font-size`).

---

## 3. Security & Dependency Audit

### `npm audit` Summary
- **All Dependencies (`npm audit`):** `17` advisories (`8` moderate, `6` high, `3` critical — mostly dev-only build/test chain: `vitest`, `vite`, `esbuild`, `eslint`, `glob`, `minimatch`).
- **Production Only (`npm audit --omit=dev`):** `3` advisories (`next`, `postcss`, `zod`).
  - `next` upgraded from `14.2.21` to latest `14.2.x` (`14.2.35`), patching the `CVE-2025-29927` middleware bypass advisory. Automated `npm audit fix --force` proposes a breaking jump to `next@16.5.1` / `zod@4.6.7`.

### Auth, RBAC & Backend Route Audit
- **Portal Authorization:** Every `28/28` route handler under `src/app/api/portal/**/route.ts` calls `getSessionUser()` AND `hasPermission()` / role checks directly inside the handler (not middleware-only; no `src/middleware.ts` exists).
- **Session Cookies (`src/lib/auth.ts`):** Uses `httpOnly: true`, `sameSite: "lax"`, `secure: isHttps` (`x-forwarded-proto === "https" || COOKIE_SECURE === "true"`).
- **Rate Limiting (`src/lib/rate-limit.ts`):** Present on `/api/auth/login` (`15/min`), `/api/public/enquiry` (`10/min`), and `/api/public/vendor-register` (`8/min`) via in-memory IP `Map`.
- **Verified Gaps:**
  - `getJwtSecret()` falls back to a hardcoded string if `AUTH_SECRET` is missing — must fail fast in production (`NODE_ENV === "production"`).
  - In-memory rate limit resets on restart and lacks progressive failed-login account lockout/backoff.
  - `next.config.mjs` lacks `Content-Security-Policy` (CSP) and `Strict-Transport-Security` (HSTS).
  - `/api/portal/documents` validates `fileUrl` only by length (`3–500`), without protocol/scheme validation (`https://` or relative `/` only) to block `javascript:` URIs.
  - `/api/health` runs `SELECT 1` cleanly, but lacks structured error logging / Sentry hooks and rate/cache controls.
  - Workspace `.env` is currently NOT listed in `.gitignore` (only `.env.local` is ignored).

---

## 4. Database (Prisma) & Production Readiness Audit

- **SQLite vs PostgreSQL:** `datasource db` in `prisma/schema.prisma` uses `sqlite`. Only `src/app/api/health/route.ts` uses raw SQL (`SELECT 1`), which is PostgreSQL-compatible. No SQLite-incompatible raw queries exist in `src/`.
- **Missing Foreign Key Indexes:** `44` Prisma models contain foreign key `*Id` columns without explicit `@@index([...])` directives (including `ProjectPhase`, `BoqItem`, `Invoice`, `Payment`, `JournalEntry`, `Task`, `PurchaseOrder`, `SiteReport`, `ComplianceRecord`, `Notification`, `SupportTicket`, `AttendanceLog`, `LeaveRequest`, `FacilityMaintenance`), which degrades join/filter performance on PostgreSQL.

---

## 5. Technical SEO, Content & Media Audit (`30` Live Routes)

- **Metadata & Open Graph Gap:**
  - `24/30` routes inherit the exact same fallback `<title>` (`80` chars, exceeding `60` chars) and fallback `<meta name="description">` (`132` chars).
  - The `4` `/guides/*` routes have custom metadata, but titles are `71–82` chars (`> 60` chars) and 2 descriptions are `170–172` chars (`> 155` chars).
  - `0/30` routes emit `og:title` / `twitter:card` or `<link rel="canonical">`.
  - No JSON-LD (`Organization`, `Service`, `FAQPage`, `Article`, `BreadcrumbList`) exists yet.
- **Indexing Hygiene:** `/robots.txt` and `/sitemap.xml` are now live, and `noindex, nofollow` is set on `/login`, `/register`, and `/portal/*` (`thank-you` states remain inline).
- **Public Placeholder Data Leakage:**
  - `/contact` renders `COMPANY_DEFAULTS` fallback strings (`+91 (Office Number — Configure in Settings)` and `India (Configure Registered Address in Settings)`) if `SystemSetting` rows aren't updated by the owner.
  - `/studio-3d` and `/projects` have now been cleaned of public `(Sample)` revision/project leakage.
- **Media Sizes (`public/videos/`):**
  - `ankesh-corporate-intro-16x9.mp4`: `3,003,943` bytes (`2.86 MiB`) — desktop-only muted Hero background.
  - `ankesh-corporate-mobile-9x16.mp4`: `2,933,224` bytes (`2.80 MiB`) — currently unreferenced by Hero (`CorporateBackgroundVideo` disables video below `768px`).
  - `next.config.mjs` sets `images: { unoptimized: true }` globally.

---

## 6. Prioritized Backlog (`P0` → `P1` → `P2`)

### P0 — Security, Data Safety & Blocking Issues
1. Enforce mandatory `AUTH_SECRET` (fail fast in production if missing/default) and add progressive login failure lockout/backoff on `/api/auth/login`.
2. Add `.env` and `prisma/*.db*` cleanly to `.gitignore`; initialize isolated repository inside `petrol_pump` on branch `upgrade/growth`.
3. Add `Content-Security-Policy`, `HSTS` (prod), and `Cache-Control` headers in `next.config.mjs`.
4. Validate URL schemes (`https://` or `/`) on `/api/portal/documents` `fileUrl` (and other user-supplied URLs) + sanitize printable fields.
5. Add missing `@@index` annotations across the `44` Prisma models with unindexed `*Id` foreign keys, plus documented PostgreSQL migration & `pg_dump` backup workflow.
6. Fix `/api/auth/me` (or add silent `/api/auth/session` returning HTTP `200 { user: null }`) to eliminate `401` browser console errors on every public page.
7. Add Vitest unit tests covering RBAC guards, rate-limiting, login backoff, and `fileUrl` sanitization.

### P1 — Conversion, SEO & Performance
1. **Unique Metadata & Open Graph (`Phase 5`):** Add `generateMetadata` / unique titles (`<= 60` chars), descriptions (`<= 155` chars), `canonical`, OG/Twitter tags, and `next/og` dynamic OG image across all public & guide pages.
2. **Structured Data (`Phase 5`):** Add valid JSON-LD schemas (`Organization`, `Service`, `FAQPage`, `BreadcrumbList`, `Article`).
3. **Hero & Contact Polish (`Phase 3`):** Replace `"Configure in Settings"` placeholder exposure on `/contact` with clean owner placeholder markers (`OWNER_INPUTS.md`) or consultation fallback; add WhatsApp / click-to-call CTAs (env/CMS-driven), explicit client outcome framing (`Plan → Design → Estimate → Build → Handover`), skip-to-content link, and back-to-top navigation.
4. **Lead Capture Engine (`Phase 4`):** Upgrade `/quote` into a focused multi-step intake with UTM/referrer/landing-page capture, honeypot + optional Cloudflare Turnstile verification, SMTP/Resend email notifications with honest fallback, and gated downloadable readiness checklist.
5. **Performance (`Phase 2`):** Add subtle `Hero` SVG/poster layer, defer video load strictly until `requestIdleCallback` / `load`, set `frameloop="demand"` (on pointer/interaction/autoRotate) in `/studio-3d` to drop idle TBT, and enable Next image optimization (`AVIF`/`WebP`).
6. **Deep Content Hubs (`Phase 5`):** Expand guide articles to `900+` genuinely helpful words with review dates, `Ankesh Diwakar` attribution, official-source verification notices, and embedded FAQs.

### P2 — Accessibility, Analytics & Polish
1. Fix all Lighthouse A11y findings (`InteractiveStationEstimator` range `aria-label`, `EnquiryForm` `<label htmlFor>` on `<select>`, heading hierarchy on `/quote`, `/studio-3d` control labels, contrast ratios, and `>= 44px` touch targets).
2. Remove unused `ankesh-corporate-mobile-9x16.mp4` (`2.80 MiB`) if mobile stays image/SVG-only (or convert to lightweight WebM).
3. Add DPDP-compliant consent banner + env-gated GA4 / Search Console / Microsoft Clarity tracking and Founder Dashboard UTM conversion card (`Phase 6`).
