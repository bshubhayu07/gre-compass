import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
  safeJsonParseArray,
} from "@/lib/security";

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

  const rows = await prisma.subjectTest.findMany({
    orderBy: [{ status: "desc" }, { name: "asc" }],
  });

  const tests = rows.map((r) => ({
    ...r,
    topics: safeJsonParseArray(r.topicsJson),
  }));

  return NextResponse.json(
    { count: tests.length, subjectTests: tests },
    { status: 200, headers: rateLimitHeaders(rl) },
  );
}
