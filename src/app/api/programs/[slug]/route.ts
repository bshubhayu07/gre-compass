import { NextRequest, NextResponse } from "next/server";
import { getProgramBySlug } from "@/lib/queries";
import {
  checkRateLimit,
  getClientIp,
  isValidSlug,
  rateLimitHeaders,
} from "@/lib/security";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const rl = checkRateLimit(`program-detail:${getClientIp(request)}`, {
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  const { slug } = await context.params;
  if (!isValidSlug(slug)) {
    return NextResponse.json(
      { error: "Invalid program slug format." },
      { status: 400, headers: rateLimitHeaders(rl) },
    );
  }

  const program = await getProgramBySlug(slug);
  if (!program) {
    return NextResponse.json(
      { error: "Program not found." },
      { status: 404, headers: rateLimitHeaders(rl) },
    );
  }

  return NextResponse.json(
    { program },
    {
      status: 200,
      headers: {
        ...rateLimitHeaders(rl),
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
