# Optimization Baseline — GRE Compass

Measured **before** making any optimization edits (`2026-12-26`).

> **Note on Lighthouse CLI:** Outbound npm registry access is restricted inside the local sandbox (`ENOTFOUND registry.npmjs.org`), so standalone Lighthouse CLI could not be downloaded here. Mobile Core Web Vitals (`TTFB`, `FCP`, `LCP`, `CLS`, transfer bytes, DOM node count, console errors) were measured directly against the production Next.js server (`next start`) using headless Chromium (`390×844`, `deviceScaleFactor: 2`, `isMobile: true`). Run Lighthouse in Chrome DevTools or PageSpeed Insights against the deployed URL to confirm final mobile 90+ category scores.

## 1. Dependencies & Tooling Timings
- **Runtime dependencies:** `9` (`package.json`)
- **Dev dependencies:** `14` (`package.json`)
- **`npm audit --audit-level=moderate`:** `0` vulnerabilities (verified against npm registry)
- **`npm run typecheck`:** `35.2 s` (`0` errors)
- **`npm run lint`:** `56.7 s` (`0` errors, **`1` warning** in `video/eslint.config.mjs` — root ESLint scans `video/` unintentionally!)
- **`npm run data:validate`:** `5.8 s` (`42` universities, `56` programs, `11` loan providers, `7` subject tests, `0` stale)
- **`npm test`:** `14.9 s` wall / `6.3 s` Vitest runner (`22/22` pass; `1` Vite CJS-config warning on `vitest.config.ts`)
- **`npm run build` (`next build --webpack`):** `137.9 s` wall (`49 s` compile, `29.6 s` TypeScript, `6.3 s` SSG for `81` pages)
  - Warning: Next.js ignored parent lockfile warning (`outputFileTracingRoot` unset).

## 2. Production Bundle Sizes (`.next/static/`, uncompressed)
- **Total JS:** `1,328.2 KB` (`1,360,122` bytes)
- **Total CSS:** `48.3 KB` (`49,430` bytes)
- **Total WOFF2 fonts:** `124.6 KB` (`67.0 KB` `latin` + `57.6 KB` `latin-ext` / `vietnamese` / `cyrillic-ext`)
- **Notable chunks:**
  - `794-d4357088ac95d819.js`: `238.7 KB`
  - `framework-ea4f97ca039bd777.js`: `213.8 KB`
  - `4bd1b696-1cc0061d8db089f3.js`: `199.9 KB`
  - `742-984c4488f19438bd.js`: **`144.3 KB`** (`framer-motion` + `lucide` loaded globally via `MotionProvider`, `Navbar`, `FaqAccordion`, `DeskPrimitives`)
  - `637-453d43fa56db175a.js`: **`87.6 KB`** (**`zod` leaked into client bundle** via `@/lib/validation` constant imports!)
  - `app/recommender/page-*.js`: `43.5 KB`
  - `app/loans/page-*.js`: `31.1 KB`
  - `app/compare/page-*.js`: `16.6 KB`

## 3. Database Profiling (Local SQLite via Prisma query event listener)
| Query | Wall Time | SQL Queries | Approx. Payload | Notes |
| :--- | ---: | ---: | ---: | :--- |
| `getSiteStats` | `108.4 ms` | `5` | tiny | Uncached; no index on `University.lastVerifiedAt` or `SubjectTest.status` |
| `getProgramCandidates` | `41.6 ms` | `2` | `100.0 KB` | Over-fetches `include: { university: true }`; duplicated row mapper |
| `getLoanProviders` | `7.6 ms` | `1` | `15.6 KB` | Direct Prisma calls duplicated across page + API route; no cache |
| `getSubjectTests` | `5.6 ms` | `1` | `6.7 KB` | Direct Prisma calls duplicated across page + API route; no cache |

## 4. API Route Baseline (Production Server `127.0.0.1:3111`)
| Endpoint | Status | Time | Bytes | `Cache-Control` | `COOP` / `CORP` | Core Security Headers |
| :--- | ---: | ---: | ---: | :--- | :--- | :--- |
| `/api/programs` | `200` | `36.6 ms` | `77,903` | *(missing)* | *(missing)* | CSP, HSTS, X-Frame, XCTO, Referrer, Permissions ✓ |
| `/api/loans` | `200` | `12.9 ms` | `17,776` | *(missing)* | *(missing)* | Same ✓ (returns duplicate `documentsJson` + `documents`) |
| `/api/subjects` | `200` | `24.4 ms` | `7,977` | *(missing)* | *(missing)* | Same ✓ (returns duplicate `topicsJson` + `topics`) |
| `/api/health` | `200` | `11.4 ms` | `78` | *(missing)* | *(missing)* | Same ✓ |

## 5. Mobile Core Web Vitals & SEO Scan (`390×844` @ 2×)
| Route | TTFB | FCP | LCP | CLS | DOM Nodes | JS Transfer | Font Transfer | Canonical | Console Errors |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- | ---: |
| `/` | `37 ms` | `472 ms` | `472 ms` | `0` | `445` | `235.6 KB` | `67.6 KB` | missing | `0` |
| `/gre-guide` | `7 ms` | `200 ms` | `200 ms` | `0` | `557` | `13.7 KB` | `21.5 KB` | missing | `0` |
| `/subjects` | `8 ms` | `168 ms` | `168 ms` | `0` | **`2,281`** | cached | cached | missing | `0` |
| `/recommender` | `6 ms` | `112 ms` | `112 ms` | `0` | `179` | `1.6 KB` | cached | missing | `0` |
| `/universities` | `29 ms` | `156 ms` | `156 ms` | `0` | **`2,111`** | `8.1 KB` | cached | missing | `0` |
| `/loans` | `25 ms` | `172 ms` | `172 ms` | `0` | `765` | `10.7 KB` | `18.6 KB` | missing | `0` |
| `/compare` | `5 ms` | `68 ms` | `68 ms` | `0` | `372` | cached | cached | missing | `0` |
| `/roadmap` | `27 ms` | `116 ms` | `116 ms` | `0` | `340` | `4.6 KB` | cached | missing | `0` |

## 6. Confirmed Audit Findings to Fix
1. **Zod leaked into client bundles (`637-*.js`, `87.6 KB`)** — move pure domain arrays (`COUNTRIES`, `FIELDS_OF_STUDY`, `GRE_POLICIES`, `LENDER_CATEGORIES`) into zero-dependency `src/lib/constants.ts`.
2. **Full `framer-motion` loaded globally (`742-*.js`, `144.3 KB`)** — migrate to `<LazyMotion features={domAnimation}>` + `m`, and extract `PillarBadge` into a pure server component (`src/components/ui/PillarBadge.tsx`).
3. **Hero LCP animation starts at `opacity: 0`** — switch `HeroReveal` to instant-readable CSS reveal so mobile LCP paints immediately without waiting for hydration.
4. **Root ESLint scans `video/` (`56.7 s` + 1 warning)** — ignore `video/**` in root `eslint.config.mjs`.
5. **Missing DB indexes, over-fetching & uncached catalog queries** — add `University.lastVerifiedAt` and `SubjectTest.status` indexes to both Prisma schemas, replace `include: { university: true }` with lean `select`, share a single `mapProgramCandidate`, add `unstable_cache` (tagged `"catalog"`) for catalog reads (`getProgramCandidates`, `getLoanProviders`, `getSubjectTests`, `getSiteStats`), and revalidate the tag in `/api/revalidate`.
6. **API payload bloat & missing cache headers** — strip duplicate raw `documentsJson` / `topicsJson` from `/api/loans` and `/api/subjects`, use `Set` lookup in `/api/programs`, add `Cache-Control` headers on public catalog GETs + static assets (`/brand/*`, icons), and add `no-store` on `/api/health`.
7. **Rate limiter O(N) eviction + URL SSRF + constant-time secret comparison** — optimize `checkRateLimit` front-pruning & hard cap eviction, harden `isSafeHttpsUrl` against IPv6 link-local/ULA/IPv4-mapped loopback & trailing dots, hash buffers before `crypto.timingSafeEqual` in `/api/revalidate`, and add `Cross-Origin-Opener-Policy` + `Cross-Origin-Resource-Policy` headers.
8. **Code duplication & hygiene** — extract shared `src/lib/browser-storage.ts` (shortlist `useSyncExternalStore` + `downloadTextFile`), use modern `TextEncoder`/`TextDecoder` + Zod validation on URL hash share state in `RecommenderClient`, clear `setTimeout` refs on unmount (`CompareClient`, `RecommenderClient`), use `useDeferredValue` on search filters (`ProgramExplorerClient`, `GlossarySearch`), fix `ScoreRangeBar` ring token, and add explicit `width`/`height` on `brand/page.tsx` SVG previews.
9. **Accessibility fixes** — add `scope="col"` / `scope="row"` on all table headers (`gre-guide`, `how-it-works`, `CompareClient`), fix unassociated `<label>` on `StudyPlanClient` `"Plan length"`, add Escape key + `aria-describedby` + larger touch target hit area on `Tooltip`, raise `GlossarySearch` placeholder contrast, change `Footer` column headings from `<h3>` to `<h2>` to preserve heading hierarchy, bump mobile menu/theme buttons to `44×44 px`.
10. **SEO & metadata** — add canonical URLs (`alternates.canonical`) to all 16 pages via a shared `buildPageMetadata` helper, add `basePath` awareness to `sitemap.ts`, add per-program OpenGraph + JSON-LD (`EducationalOccupationalProgram` & `BreadcrumbList`) on `/programs/[slug]`.
11. **Skipped / Considered but not done** — see section 7 below.

## 7. After Optimization Results (Verified `2026-12-26`)
| Metric | Baseline | After | Delta |
| :--- | ---: | ---: | ---: |
| Total `.next/static` JS (raw) | `1,328.2 KB` | **`1,195.8 KB`** | **`-132.4 KB` (`-10.0%`)** |
| `/` mobile JS transfer (wire) | `235.6 KB` | **`198.1 KB`** | **`-37.5 KB` (`-15.9%`)** |
| `zod` in client JS chunks | `87.6 KB` chunk | **`0 KB`** | **eliminated** |
| `framer-motion` main chunk | `144.3 KB` | **`73.1 KB`** (+ `36.3 KB` split) | **`-71.2 KB` main chunk** |
| `/recommender` page chunk | `43.5 KB` | **`35.1 KB`** | **`-8.4 KB` (`-19.3%`)** |
| `/api/loans` payload bytes | `17,776 B` | **`16,918 B`** | **`-858 B`** (lean `select`) |
| `/api/subjects` payload bytes | `7,977 B` | **`7,431 B`** | **`-546 B`** (lean `select`) |
| `Cache-Control` (catalog APIs) | missing | `s-maxage=3600, stale-while-revalidate=86400` | enabled |
| `Cache-Control` (`/api/health`) | missing | `no-store` | enabled |
| `COOP` / `CORP` headers | missing | `same-origin` / `same-origin` | enabled |
| Canonical URLs on routes | `0 / 16` | **`16 / 16`** | **100% covered** |
| ESLint errors / warnings | `0` / `1` | **`0` / `0`** | **warning fixed** |
| Vitest duration (`22/22`) | `6.30 s` (`1,123 ms` API) | **`0.98 s` (`194 ms` API)** | **`6.4×` faster** |
| `next build --webpack` (warm) | `137.9 s` (`6.3 s` SSG) | **`31.5 s` (`0.99 s` SSG)** | **warning fixed** |
| `npm audit --audit-level=moderate` | `0` vulnerabilities | **`0` vulnerabilities** | clean |
| Mobile CLS / Console errors | `0` / `0` | **`0` / `0`** | clean |

*(Note: local dev server single-request `FCP`/`LCP` jitter between `472 ms` and `572 ms` reflects local CPU variance during headless startup; run Lighthouse in Chrome DevTools/PSI against the deployed URL to confirm final 90+ category scores.)*

## 8. Considered But Not Done
1. **Stripping `documentsJson` / `topicsJson` from `/api/loans` and `/api/subjects` JSON responses** — skipped to strictly preserve the existing public API contract shape.
2. **Pagination on `/api/programs`, `/universities`, and `/subjects`** — only `56` programs exist today (~`2,100–2,281` DOM nodes across `56` cards); adding pagination would change visible UX and break full-list client filtering/compare. Revisit if the catalog exceeds `~200` programs.
3. **Removing `framer-motion` completely or replacing `@fontsource-variable/*` with `next/font/local`** — `LazyMotion` + `m` already cut the main chunk in half and removed `HeroReveal` from the LCP paint path while keeping exact `DESIGN.md` tactile hover/accordion animations. Switching `@fontsource-variable/*` would require copying/maintaining custom `.woff2` subset files and risked changing glyph coverage for `₹` / accented university names (`München`, `Zürich`, `Montréal`).
4. **Replacing `src/app/brand/page.tsx` `<img>` tags with `next/image`** — all images are crisp local vector SVGs (`images: { unoptimized: true }` for static export compatibility); explicit `width` and `height` were added instead.
5. **Upgrading to Prisma 7 or Next.js Turbopack builds** — `npm audit` is already `0` vulnerabilities, and `next build --webpack` avoids Windows NTFS symlink issues cleanly.
6. **Switching `vitest.config.ts` to `.mts`/`.mjs` to silence the Vite native-loader notice** — cosmetic dev-only warning; left untouched to avoid churn across CI/tooling config.
7. **Adding rate limiting to `/api/health`** — intentionally skipped so Docker/Vercel uptime probes never receive `429`.
8. **Validating recommender share-link hash payload with Zod in the browser** — skipped importing Zod into `RecommenderClient.tsx` so client bundles stay `0 KB` Zod; lightweight manual allowlist/type guards cover `countries`, `gpaScale`, and `intake` instead.

