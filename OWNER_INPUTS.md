# OWNER_INPUTS.md — Required Real Business Details (`TODO_OWNER`)

Per project rules, **zero fake phone numbers, office addresses, client names, testimonials, certifications, or completed project metrics** will ever be invented. Please supply the verified business details below so they can replace placeholders across the website, SEO structured data (`LocalBusiness`), WhatsApp/call CTAs, and guides:

| Key / Field | Where Used | Current Status | Needed From Owner |
| --- | --- | --- | --- |
| `OWNER_OFFICE_PHONE` | Header / Footer / `/contact` / Click-to-Call | Placeholder fallback (`Scheduled via Consultation Desk` / `Configure in Settings` on `/contact`) | Exact verified business phone number (e.g. `+91-XXXXXXXXXX`) |
| `OWNER_WHATSAPP_NUMBER` | Floating WhatsApp CTA & Quote fallback | Not yet configured | Official WhatsApp Business number with country code |
| `OWNER_REGISTERED_ADDRESS` | Footer / `/contact` / `LocalBusiness` JSON-LD | `India (Configure Registered Address in Settings)` | Street address, city, state, PIN code, GST/CIN if desired |
| `OWNER_SERVICE_STATES` | Location & service-area disclosures | Pan-India placeholder | Specific states/cities where turnkey execution teams actively operate |
| `OWNER_CASE_STUDIES` | `/projects` & Homepage Gallery | Shows architectural reference typologies only | Verified real completed/ongoing project photos, cities, and scopes (if ready to publish) |
| `OWNER_TESTIMONIALS` | Homepage Testimonials | Hidden (no fake reviews allowed) | Real named client quotes with permission |
| `OWNER_REGULATIONS_SIGNOFF` | `/guides/*` (`petrol-pump-cost-breakdown`, `plot-size`, `peso-fire-noc`, `ev-cstore`) | Marked "verify with official sources" | Review & approval of all technical/OMC regulatory text and pricing commentary |
| `OWNER_EMAIL_SMTP_RESEND` | `/api/public/enquiry` email alerts + auto-reply | In-app CRM & notifications only | `RESEND_API_KEY` or SMTP credentials (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `FOUNDER_NOTIFY_EMAIL`) |
| `OWNER_ANALYTICS_IDS` | Phase 6 Analytics & Consent | Not configured | `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_CLARITY_ID`, Google Search Console meta token |
| `OWNER_TURNSTILE_KEYS` | Phase 4 `/quote` spam protection | Honeypot planned | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` (optional) |
| `OWNER_POSTGRES_URL` | Phase 1 Production Database | Local SQLite (`file:./dev.db`) active | Managed PostgreSQL `DATABASE_URL` when deploying to production |
