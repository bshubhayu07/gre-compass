import { NextRequest, NextResponse } from "next/server";
import { getProgramCandidates } from "@/lib/queries";
import { recommendPrograms } from "@/lib/recommender";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/security";
import { recommendRequestSchema } from "@/lib/validation";

/**
 * Stateless, privacy-preserving university recommender endpoint.
 *
 * SECURITY & PRIVACY:
 * - Validates input strictly with Zod before reading DB records.
 * - Never logs, persists, or caches user GRE scores, GPA, work history, or budget.
 * - Computes guidance strictly in memory and discards the payload immediately.
 */
export async function POST(request: NextRequest) {
  const rl = checkRateLimit(`recommend:${getClientIp(request)}`, {
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a minute before trying again." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: rateLimitHeaders(rl) },
    );
  }

  const parsed = recommendRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your inputs and try again.",
        details: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: rateLimitHeaders(rl) },
    );
  }

  const candidates = await getProgramCandidates();
  const result = recommendPrograms(candidates, parsed.data);

  return NextResponse.json(result, {
    status: 200,
    headers: {
      ...rateLimitHeaders(rl),
      "Cache-Control": "no-store, private",
    },
  });
}
