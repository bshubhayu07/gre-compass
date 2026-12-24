# GRE Compass

**Live Demo (GitHub Pages):** [https://bshubhayu07.github.io/gre-compass/](https://bshubhayu07.github.io/gre-compass/)

A secure, mobile-first, zero-login web application giving students (primarily from India) a plain-language guide to the **GRE**, **graduate programs abroad**, and **education financing**.

## Key Features
- **GRE Exam Guide (`/gre-guide`):** "GRE in 5 minutes", sections (AWA / Verbal / Quant), scoring scales, India fees ($249 USD), Test Center vs At-Home, registration steps, retake/validity/ScoreSelect® rules, accommodations, FAQ, and searchable glossary.
- **Subject Availability & Program Explorer (`/subjects`):** Official ETS status of active (**Mathematics, Physics, Psychology**) vs discontinued Subject Tests with an "as of" date, plus a filterable explorer across **42 universities, 56 programs, 6 countries, and 9 fields**.
- **Study-Plan Generator (`/study-plan`):** 4-, 8-, and 12-week schedules based on target score, diagnostic baseline, test date, and daily hours; saved in `localStorage` with `.ics` calendar and `.txt` export.
- **University Recommender (`/recommender`):** 5-step guided wizard with live GPA/CGPA/Percentage converter, transparent **Ambitious / Target / Safe** rules (`/how-it-works`), GRE-optional/test-blind flags, shortlist, side-by-side comparison of 2–4 universities (`/compare`), and privacy-preserving `#state=` shareable links.
- **Education Loans & Funding (`/loans`, `/scholarships`):** 11 verified loan schemes (public-sector India, private/NBFC India, international no-collateral), interactive EMI & moratorium calculator with SVG repayment chart, Total Cost of Study estimator with editable FX assumptions, and scholarships/assistantships overview.
- **Application Roadmap (`/roadmap`):** Interactive 12-month-to-visa timeline with `localStorage` progress, Markdown checklist download, and `.ics` deadline reminders.
- **Privacy & Security (`/privacy`, `SECURITY.md`):** Zero accounts, zero tracking cookies, zero server-side logging/storage of scores or finances.

## Tech Stack
- **Next.js 16 (App Router)**, **React 19**, **TypeScript (`strict: true`)**, **Tailwind CSS v4**
- **Prisma ORM 6.12.0** (SQLite for fast local/CI dev; `prisma/schema.postgres.prisma` for PostgreSQL production on Neon/Supabase/Docker)
- **Zod** for shared validation; custom lightweight accessible **SVG charts**
- **Vitest** (unit + API integration) & **Playwright** (desktop + mobile E2E)

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Generate Prisma client, push schema & seed SQLite DB
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 4. Validate dataset integrity
npm run data:validate

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables (`.env.example`)
| Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | `file:./dev.db` for local SQLite, or PostgreSQL connection string (`sslmode=require`) for production |
| `REVALIDATE_SECRET` | Random bearer token protecting `POST /api/revalidate` (generate via `openssl rand -hex 32`) |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL (for `sitemap.xml`, `robots.txt`, and OpenGraph tags) |

## Verification & Testing Commands
```bash
npm run format:check     # Prettier check
npm run lint             # ESLint
npm run typecheck        # Strict TypeScript check
npm run data:validate    # Schema, bounds, URL, duplicate & coverage validator
npm test                 # Vitest unit + API integration tests
npm run build            # Production Next.js build
npm run test:e2e         # Playwright E2E tests (desktop + mobile)
npm audit                # Dependency security check
```

## Data Update Workflow (Safe, Never Silently Overwrites)
1. Edit records under `prisma/data/{universities,programs,loan-providers,subject-tests}.ts`.
2. Update `lastVerifiedAt` (`YYYY-MM-DD`) and confirm the official `https://` `sourceUrl`. Leave unavailable attributes as `null` (rendered as `"Not available"`).
3. Run `npm run data:validate` and re-seed (`npx tsx prisma/seed.ts` — fully idempotent via `upsert`).
4. `.github/workflows/data-freshness.yml` runs **weekly** (and manually via `workflow_dispatch`) to check source links and flag records older than 90 days, opening a GitHub Issue report without modifying live data.
5. After approving and deploying updated seed data, call `POST /api/revalidate` with `Authorization: Bearer $REVALIDATE_SECRET` to refresh ISR pages immediately without a full rebuild.

## Production Deployment

### Option A — Vercel + Managed PostgreSQL (Neon or Supabase)
Accounts you must create: **GitHub**, **Vercel**, and **Neon** (or **Supabase**).
1. Push this repo to GitHub (`main` branch).
2. Create a PostgreSQL database on Neon/Supabase and copy its connection string (`DATABASE_URL`).
3. Import the GitHub repo in **Vercel** and set environment variables:
   - `DATABASE_URL` (Postgres URL with `?sslmode=require`)
   - `REVALIDATE_SECRET` (random 32-byte hex string)
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL, e.g. `https://gre-compass.vercel.app`)
4. Set Vercel Build Command to:
   ```bash
   npx prisma generate --schema=prisma/schema.postgres.prisma && npm run build
   ```
5. Push schema & seed production once from your machine:
   ```bash
   DATABASE_URL="postgresql://..." npx prisma db push --schema=prisma/schema.postgres.prisma
   DATABASE_URL="postgresql://..." npx tsx prisma/seed.ts
   ```
6. **Rollback:** Use Vercel Deployments → pick the previous green deployment → **Promote to Production**.

### Option B — Docker Compose (App + PostgreSQL)
```bash
docker compose up -d --build
# Check health:
curl http://localhost:3000/api/health
```

### Option C — GitHub Pages (Static Export)
Deployed automatically via `.github/workflows/pages.yml` (`STATIC_EXPORT=1`) to **[https://bshubhayu07.github.io/gre-compass/](https://bshubhayu07.github.io/gre-compass/)**. Enable **Settings → Pages → Source: GitHub Actions** once on the repository. In static mode, the recommender runs directly in the browser using the verified seed dataset (`#state=` share links stay client-side).

## Disclaimers
- Information is indicative and changes often. Always confirm with the official university, ETS, or lender website.
- Loan and EMI tools are informational only and do not constitute financial advice.
- Recommender output is guidance only — not an admission prediction or guarantee.
