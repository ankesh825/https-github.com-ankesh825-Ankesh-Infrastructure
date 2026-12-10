# Ankesh Infrastructure Platform — Final Audit & Growth Upgrade Report

**Branch:** `upgrade/growth`  
**Audit & Upgrade Completion Date:** 2026-12-10  
**Stack:** Next.js `14.2.35` (App Router), React `18.3.1`, Prisma `5.22.0` (`SQLite` dev / PostgreSQL migration-ready), Three.js `0.170.0` + `@react-three/fiber` `8.17.10`, `jose` `5.9.6`, `bcryptjs` `2.4.3`, `zod` `3.24.1`, `vitest` `2.1.9`.

> **Honest Scope Statement:** Every metric, route check, test pass count, and Lighthouse score in this report comes strictly from direct runs executed after the final code edit. Real owner phone numbers, office address, Resend/SMTP keys, analytics IDs, and project case studies are intentionally left unpopulated until the owner confirms them (see [`OWNER_INPUTS.md`](file:///c:/Users/satyaveer%20singh/Downloads/petrol_pump/OWNER_INPUTS.md)).

---

## 1. Automated Verification Summary (After Final Code Edit)

| Check | Command | Verified Result | Notes |
| --- | --- | --- | --- |
| **TypeScript Strict Check** | `npx tsc --noEmit` | **PASS (`0` errors)** | Full typecheck across all App Router pages, API handlers, Prisma client, and utilities. |
| **Unit & Security Tests** | `npx vitest run` | **PASS (`6/6` files, `14/14` tests)** | `sustainability.test.ts` (1), `accounting.test.ts` (2), `boq.test.ts` (1), `security-phase1.test.ts` (4), `auth-rbac.test.ts` (4), `research-safety.test.ts` (2). |
| **Production Build** | `npm run build` | **PASS (`92/92` routes)** | Shared First Load JS: `87.5 kB`; Homepage `/`: `119 kB`; `/studio-3d`: `110 kB` (+ dynamic 3D chunk). |
| **Live Route Sweep** | `qa_verify.mjs` (`localhost:3000`) | **PASS (`31/31` HTTP `200`)** | All public pages, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, and `/api/health` returned `200`. |
| **Auth/Portal `noindex`** | `qa_verify.mjs` | **PASS (`4/4` `noindex`)** | `/login`, `/register`, `/vendor-registration`, `/portal/founder` emit `<meta name="robots" content="noindex, nofollow">` and are disallowed in `/robots.txt`. |
| **E2E Lead & DB Persistence** | `e2e_lead_check.mjs` | **PASS (`201`, cleaned)** | Verified UTM attribution (`utmSource`, `utmCampaign`, `landingPage`, `referrer`) + DPDP `consentGiven` saved in SQLite via `/api/public/enquiry`, then removed test row. |

---

## 2. Measured Performance Before vs. After (Headless Edge + Lighthouse `12.8.2`)

| Route (Preset) | Before Perf / LCP / TBT | After Perf / LCP / TBT | After A11y / BP / SEO | CLS |
| --- | --- | --- | --- | --- |
| `/` Home (Mobile) | `97` / `2.5 s` / `0 ms` | **`96`** / `2.6 s` / **`10 ms`** | **`96` / `96` / `100`** | `0` |
| `/` Home (Desktop) | `100` / `0.6 s` / `0 ms` | **`100`** / **`0.6 s`** / **`0 ms`** | **`96` / `96` / `100`** | `0.02` |
| `/quote` (Mobile) | `98` / `2.3 s` / `0 ms` | **`98`** / **`2.3 s`** / **`0 ms`** | **`96` / `96` / `100`** | `0` |
| `/insights` (Mobile) | _Not baselined_ | **`98`** / **`2.3 s`** / **`0 ms`** | **`100` / `96` / `100`** | `0` |
| `/services` (Mobile) | `98` / `2.2 s` / `10 ms` | **`98`** / **`2.3 s`** / **`10 ms`** | **`100` / `96` / `100`** | `0` |
| `/industries/petrol-pump` (Mobile) | `98` / `2.3 s` / `50 ms` | **`98`** / **`2.3 s`** / **`10 ms`** | **`96` / `96` / `100`** | `0` |
| `/studio-3d` (Mobile) | `68` / `2.2 s` / `147,930 ms` | **`71`** / `2.3 s` / **`1,690 ms`** | **`91` / `96` / `100`** | `0` |

Key performance & quality wins:
- Switched WebGL canvas in `PetrolStationScene.tsx` to `frameloop="demand"` (re-rendering on demand instead of saturating mobile software WebGL at 60 FPS idle), cutting `/studio-3d` mobile Total Blocking Time by **98.9%** (`147,930 ms` → `1,690 ms`).
- Fixed anonymous browser console `401` noise by introducing silent `/api/auth/session` lookup.
- Fixed form label bindings, heading hierarchy, and contrast deductions across `/` (`91` → `96`), `/quote` (`94` → `96`), `/insights` (`100`), `/services` (`100`), and `/studio-3d` (`86` → `91`).
- Removed unused `public/videos/ankesh-corporate-mobile-9x16.mp4` (`2.80 MiB`).

---

## 3. Security Hardening & Bugs Fixed (`Phase 1` & End-to-End Audit)

1. **Framework & Advisory Status:**
   - Upgraded `next` from `14.2.21` to `14.2.35` (patching `CVE-2025-29927` middleware bypass).
   - `npm audit --omit=dev` still reports upstream Next `< 16.3.0-preview.10` / `postcss` / `zod < 4.6.6` advisories whose automated fixes require breaking major upgrades (`next@16.5.1`, `zod@4.6.7`). Mitigated within Next 14.2.35 by keeping server-side per-handler RBAC on every route, disabling `remotePatterns` image domains (`images: { unoptimized: true }` for local/static assets only), and adding defense-in-depth headers.
2. **Per-Handler RBAC, IDOR Fixes & Auth Safety:**
   - Verified every `/api/portal/*` route enforces `getSessionUser()` + `hasPermission()` / role check directly in the route handler.
   - Closed customer/vendor IDOR paths in `/api/portal/designs` and `/api/portal/tickets`.
   - Enforced fail-fast `AUTH_SECRET` requirement in `NODE_ENV=production` (`src/lib/auth.ts`).
   - Added progressive failed-login lockout/backoff (`src/lib/rate-limit.ts` + `/api/auth/login`) and IP rate limiting on public forms.
   - Normalized HTTP cookies with `httpOnly`, `sameSite: "lax"`, and HTTPS-aware `secure`.
3. **Input Validation, XSS/URL Hardening & Malformed Body Safety (`readSafeJson`):**
   - Replaced raw `req.json()` calls across **22** auth, portal, and public API route handlers with `readSafeJson(req)` (`src/lib/security.ts`), returning deterministic HTTP `400` on malformed JSON instead of unhandled `500` errors.
   - Enforced `isSafeHttpOrRelativeUrl()` protocol validation on links/documents in `/api/portal/documents` and `/api/portal/notifications`.
4. **HTTP Security Headers (`next.config.mjs`):**
   - Verified live responses emit `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
5. **Live Security Probe Results (`qa_verify.mjs`):**
   - `GET /api/portal/overview` (unauthenticated) → `401`
   - `GET /api/portal/enquiries` (unauthenticated) → `403`
   - `GET /api/portal/hr` (unauthenticated) → `403`
   - `POST /api/public/enquiry` (`{bad` malformed JSON) → `400`
   - `POST /api/public/enquiry` (filled `_hp` honeypot) → `400`
   - `POST /api/public/enquiry` (`consentGiven: false`) → `400`

---

## 4. Database, Lead Engine, SEO & Analytics Improvements

- **Database Indexes & PostgreSQL Readiness (`prisma/schema.prisma`, `DEPLOYMENT.md`):**
  - Added `60` missing foreign-key `@@index` directives across `44` models plus UTM attribution fields (`source`, `utmSource`, `utmMedium`, `utmCampaign`, `landingPage`, `referrer`, `consentGiven`, `@@index([utmSource])`) on `Enquiry`.
  - Verified `/api/health` runs live `SELECT 1` connectivity check + structured JSON error logging (`src/lib/security.ts`).
- **Lead Conversion Engine (`Phase 4`):**
  - Converted `/quote` (`EnquiryForm.tsx` `mode="wizard"`) into a 4-step intake wizard (`Project Type` → `Plot & Location` → `Scope & Budget` → `Contact & DPDP Consent`) capturing UTMs, landing page, referrer, honeypot, optional Cloudflare Turnstile verification, and offline consultation fallbacks.
  - Added transactional Resend email hook (`src/lib/notifications-email.ts`) that honestly reports unconfigured status rather than faking email delivery.
  - Added floating WhatsApp / Click-to-Call / Back-to-Top bar (`FloatingContactBar.tsx`), strictly env-gated (`NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_OFFICE_PHONE`) so zero fabricated numbers are shown.
  - Added gated **21-Point Petrol Pump Project Readiness Checklist** lead magnet (`ReadinessChecklistMagnet.tsx`) on `/insights`.
  - Surfaced Lead UTM/Funnel attribution pills inside Founder Control Center (`/portal/founder`) and Source breakdown inside Enterprise BI Analytics (`/portal/analytics`, `/api/portal/analytics`).
- **Technical SEO & DPDP Consent (`Phase 5` & `Phase 6`):**
  - Added concise unique titles (`<= 60` chars), descriptions (`96–134` chars), canonical URLs, OG/Twitter tags (`src/lib/seo.ts`), dynamic `opengraph-image.tsx`, `/sitemap.xml`, and `/robots.txt` across all public pages and `/guides/*`.
  - Added `Organization`, `FAQPage`, `Article` (authored/attributed to `Ankesh Diwakar` with official-source disclaimers), and `BreadcrumbList` JSON-LD schemas.
  - Added non-blocking DPDP Cookie & Analytics Consent banner (`ConsentAnalytics.tsx`) gating optional GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`), Microsoft Clarity (`NEXT_PUBLIC_CLARITY_ID`), and Google Site Verification (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).

---

## 5. Remaining Owner Actions & Deployment Checklist

1. **Populate Real Business Inputs ([`OWNER_INPUTS.md`](file:///c:/Users/satyaveer%20singh/Downloads/petrol_pump/OWNER_INPUTS.md)):**
   - Confirm verified office phone (`NEXT_PUBLIC_OFFICE_PHONE`), WhatsApp Business number (`NEXT_PUBLIC_WHATSAPP_NUMBER`), and registered physical address (enables `LocalBusiness` address & click-to-call/WhatsApp triggers).
   - Provide `RESEND_API_KEY` + `FOUNDER_NOTIFY_EMAIL` (for instant lead notifications & visitor confirmation emails).
   - Optional: configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_CLARITY_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, and `SENTRY_DSN`.
   - Review technical guides (`/guides/*`) and readiness checklist before publishing under your final production domain.
2. **Production Infrastructure Checklist ([`DEPLOYMENT.md`](file:///c:/Users/satyaveer%20singh/Downloads/petrol_pump/DEPLOYMENT.md)):**
   - Provision managed PostgreSQL, switch `provider = "postgresql"` in `prisma/schema.prisma`, set strong 32+ char `AUTH_SECRET`, and set `COOKIE_SECURE="true"` behind HTTPS/TLS.
   - Set `NEXT_PUBLIC_SITE_URL` to your canonical HTTPS domain, submit `/sitemap.xml` in Google Search Console, and schedule automated `pg_dump` backups.
