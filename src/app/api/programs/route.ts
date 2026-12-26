import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProgramCandidates } from "@/lib/queries";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/security";
import { COUNTRIES, GRE_POLICIES } from "@/lib/constants";

const querySchema = z.object({
  country: z.enum(COUNTRIES).optional(),
  field: z.string().min(1).max(100).optional(),
  grePolicy: z.enum(GRE_POLICIES).optional(),
  q: z.string().max(80).optional(),
  slugs: z.string().max(600).optional(),
});

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(`programs:${getClientIp(request)}`, {
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  const sp = request.nextUrl.searchParams;
  const parsed = querySchema.safeParse({
    country: sp.get("country") || undefined,
    field: sp.get("field") || undefined,
    grePolicy: sp.get("grePolicy") || undefined,
    q: sp.get("q") || undefined,
    slugs: sp.get("slugs") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters",
        details: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: rateLimitHeaders(rl) },
    );
  }

  const { country, field, grePolicy, q, slugs } = parsed.data;
  const slugSet = slugs
    ? new Set(
        slugs
          .split(",")
          .map((s) => s.trim())
          .filter((s) => /^[a-z0-9-]+$/.test(s))
          .slice(0, 10),
      )
    : null;
  const fieldNeedle = field ? field.toLowerCase() : null;
  const searchNeedle = q ? q.toLowerCase() : null;

  const all = await getProgramCandidates();
  const filtered = all.filter((p) => {
    if (slugSet && slugSet.size > 0 && !slugSet.has(p.slug)) return false;
    if (country && p.university.country !== country) return false;
    if (fieldNeedle && p.field.toLowerCase() !== fieldNeedle) return false;
    if (grePolicy && p.grePolicy !== grePolicy) return false;
    if (searchNeedle) {
      const hay =
        `${p.university.name} ${p.university.shortName} ${p.university.city} ${p.university.country} ${p.degreeName} ${p.field}`.toLowerCase();
      if (!hay.includes(searchNeedle)) return false;
    }
    return true;
  });

  return NextResponse.json(
    { count: filtered.length, programs: filtered },
    {
      status: 200,
      headers: {
        ...rateLimitHeaders(rl),
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
