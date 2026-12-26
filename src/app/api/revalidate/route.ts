import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import crypto from "crypto";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/security";
import { revalidateRequestSchema } from "@/lib/validation";

const DEFAULT_PATHS = ["/", "/subjects", "/universities", "/loans", "/recommender"];

function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(`revalidate:${getClientIp(request)}`, {
    limit: 10,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  const expected = process.env.REVALIDATE_SECRET;
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";

  if (!expected || !token || !safeCompare(token, expected)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: rateLimitHeaders(rl) },
    );
  }

  let body: unknown = {};
  try {
    const raw = await request.text();
    if (raw.trim().length > 0) body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: rateLimitHeaders(rl) },
    );
  }

  const parsed = revalidateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid paths list." },
      { status: 400, headers: rateLimitHeaders(rl) },
    );
  }

  const paths = parsed.data.paths ?? DEFAULT_PATHS;
  revalidateTag("catalog", "max");
  for (const p of paths) {
    revalidatePath(p);
  }

  return NextResponse.json(
    { revalidated: true, paths },
    { status: 200, headers: rateLimitHeaders(rl) },
  );
}
