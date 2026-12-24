# Security Policy — GRE Compass

## Security Architecture & Baseline Controls
- **Strict Input Validation:** All API query parameters, route slugs (`^[a-z0-9-]+$`),
  and JSON request bodies are validated server-side with **Zod** (`src/lib/validation.ts`).
- **Parameterized Queries Only:** All database access goes through **Prisma ORM**.
  `$queryRawUnsafe` and dynamic SQL concatenation are strictly prohibited.
- **Zero Server-Side PII Storage or Logging:** User GRE scores, GPA values, work
  experience, and budgets submitted to `POST /api/recommend` are processed strictly in
  memory, returned with `Cache-Control: no-store, private`, and never persisted or logged.
  Shareable links store wizard state inside the URL fragment (`#state=...`), which
  browsers do not send to servers on HTTP requests.
- **Rate Limiting:** Every API endpoint is guarded by a bounded sliding-window IP rate
  limiter (`src/lib/security.ts`) returning `429` with `Retry-After` and
  `X-RateLimit-*` headers. (For multi-region clustered deployments, back the limiter
  with Redis/Upstash.)
- **HTTP Security Headers (`next.config.ts`):**
  - `Content-Security-Policy` (no `'unsafe-eval'` in production, `frame-ancestors 'none'`, `object-src 'none'`)
  - `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`)
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
  - `poweredByHeader: false`
- **SSRF & URL Validation:** All stored `sourceUrl` values are validated to strictly
  use `https://` and reject localhost, `.local`, `.internal`, loopback, link-local, and
  private RFC1918 IPv4 ranges. No endpoint fetches user-supplied URLs.
- **XSS Prevention:** No `dangerouslySetInnerHTML` is used with user or untrusted data
  (only a static 5-line `beforeInteractive` theme initializer).
- **Protected Revalidation Endpoint:** `POST /api/revalidate` uses constant-time
  `crypto.timingSafeEqual` verification against `REVALIDATE_SECRET`.
- **Dependency Hygiene:** All dependencies are pinned to exact versions; run
  `npm audit` in CI and keep 0 high/critical vulnerabilities.
- **Secrets Management:** `.env` and `*.db` are gitignored; commit only `.env.example`.

## Reporting a Vulnerability
If you discover a security vulnerability, please open a **private security advisory**
on the GitHub repository or email the maintainer directly rather than filing a public
issue. Include reproduction steps and expected vs actual behavior.
