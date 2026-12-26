import { NextRequest, NextResponse } from "next/server";
import { getSubjectTests } from "@/lib/queries";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/security";

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(`subjects:${getClientIp(request)}`, {
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  const tests = await getSubjectTests();

  return NextResponse.json(
    { count: tests.length, subjectTests: tests },
    {
      status: 200,
      headers: {
        ...rateLimitHeaders(rl),
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
