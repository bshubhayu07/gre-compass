import type { NextRequest } from "next/server";

const SLUG_REGEX = /^[a-z0-9-]+$/;

export function isValidSlug(value: string): boolean {
  return value.length >= 1 && value.length <= 120 && SLUG_REGEX.test(value);
}

/**
 * Validates that a URL strictly uses https:// and does not target localhost,
 * internal domains, loopback, link-local, or private RFC1918 IPv4 ranges.
 */
export function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();

    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host === "::1" ||
      host === "[::1]"
    ) {
      return false;
    }

    // Reject IPv4 private / loopback / link-local ranges
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4) {
      const a = Number(ipv4[1]);
      const b = Number(ipv4[2]);
      if (
        a === 0 ||
        a === 10 ||
        a === 127 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168)
      ) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export function safeJsonParseArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

interface BucketEntry {
  timestamps: number[];
}

const MAX_TRACKED_KEYS = 5000;
const rateBuckets = new Map<string, BucketEntry>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtSeconds: number;
  retryAfterSeconds: number;
}

export function getClientIp(request: NextRequest | Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "127.0.0.1";
}

/**
 * Bounded in-memory sliding-window rate limiter per client key.
 * For multi-region production clusters, swap the backing store for Upstash Redis.
 */
export function checkRateLimit(
  key: string,
  options: { limit?: number; windowMs?: number } = {},
): RateLimitResult {
  const limit = options.limit ?? 60;
  const windowMs = options.windowMs ?? 60_000;
  const now = Date.now();
  const windowStart = now - windowMs;

  if (rateBuckets.size > MAX_TRACKED_KEYS) {
    // Evict expired or oldest entries to keep memory bounded
    for (const [k, v] of rateBuckets.entries()) {
      const fresh = v.timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        rateBuckets.delete(k);
      } else {
        v.timestamps = fresh;
      }
      if (rateBuckets.size <= MAX_TRACKED_KEYS * 0.8) break;
    }
  }

  const entry = rateBuckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0] ?? now;
    const resetAtMs = oldest + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - now) / 1000));
    rateBuckets.set(key, entry);
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAtSeconds: Math.ceil(resetAtMs / 1000),
      retryAfterSeconds,
    };
  }

  entry.timestamps.push(now);
  rateBuckets.set(key, entry);

  const resetAtMs = (entry.timestamps[0] ?? now) + windowMs;
  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - entry.timestamps.length),
    resetAtSeconds: Math.ceil(resetAtMs / 1000),
    retryAfterSeconds: 0,
  };
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAtSeconds),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfterSeconds);
  }
  return headers;
}

/**
 * Helper used exclusively in tests to reset rate limiter buckets deterministically.
 */
export function __resetRateLimiterForTests(): void {
  rateBuckets.clear();
}
