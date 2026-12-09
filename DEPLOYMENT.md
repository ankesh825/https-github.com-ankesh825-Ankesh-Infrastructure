# Production Deployment, PostgreSQL Migration & Backup Guide

## 1. Required Production Environment Variables
Copy `.env.example` to `.env` and populate every required secret before starting the server:
- `DATABASE_URL`: PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST:5432/ankesh_erp?schema=public`)
- `AUTH_SECRET`: Cryptographically random `32+` character secret (`openssl rand -base64 32`). Production startup fails fast if `AUTH_SECRET` is missing, shorter than 32 chars, or uses a placeholder value.
- `COOKIE_SECURE="true"`: Enforces `Secure` session cookies behind HTTPS / TLS termination.
- `NEXT_PUBLIC_SITE_URL`: Canonical origin (e.g. `https://ankeshinfrastructure.com`) used by `sitemap.ts` and `robots.ts`.
- `SENTRY_DSN` *(optional)*: Enables external exception reporting via `captureException()`.

---

## 2. Migrating from Local SQLite to Production PostgreSQL
All 53 models and raw SQL checks (`SELECT 1` in `/api/health`) are PostgreSQL-compatible, and foreign key indexes (`@@index`) are defined across all models.

1. In `prisma/schema.prisma`, change the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Set `DATABASE_URL` in production `.env`.
3. Regenerate Prisma client and push/apply migrations:
   ```bash
   npx prisma generate
   npx prisma db push
   # Or for versioned migrations in CI/CD:
   npx prisma migrate deploy
   ```
4. Initialize required roles & Founder account on fresh databases:
   ```bash
   npx tsx prisma/seed.ts
   ```
   > **Security:** Immediately change default credentials after initial login via `/api/auth/change-password`.

---

## 3. Database Backup & Restore Procedure

### Daily Automated PostgreSQL Backup (`pg_dump`)
Run via cron or managed platform snapshots:
```bash
# Compressed binary dump (recommended)
pg_dump "$DATABASE_URL" -Fc -f "backups/ankesh_erp_$(date +%Y%m%d_%H%M).dump"
```

### Verified Restore Procedure
```bash
# Restore into target PostgreSQL database
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" "backups/ankesh_erp_YYYYMMDD_HHMM.dump"
```

### In-App Executive JSON Snapshot
Authenticated **Founder** users can also download structured JSON operational diagnostics & records at any time from `/portal/settings` (`/api/portal/backup?download=1`), while automated point-in-time recovery remains managed at PostgreSQL infrastructure level.
