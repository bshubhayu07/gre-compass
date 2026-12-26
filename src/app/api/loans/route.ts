import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getLoanProviders } from "@/lib/queries";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/security";
import { LENDER_CATEGORIES } from "@/lib/constants";

const querySchema = z.object({
  category: z.enum(LENDER_CATEGORIES).optional(),
  collateral: z.enum(["SECURED_ONLY", "BOTH", "NO_COLLATERAL"]).optional(),
});

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(`loans:${getClientIp(request)}`, {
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
    category: sp.get("category") || undefined,
    collateral: sp.get("collateral") || undefined,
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

  const allProviders = await getLoanProviders();
  const providers = allProviders.filter((r) => {
    if (parsed.data.category && r.category !== parsed.data.category) return false;
    if (parsed.data.collateral && r.collateralRequired !== parsed.data.collateral) {
      return false;
    }
    return true;
  });

  return NextResponse.json(
    { count: providers.length, providers },
    {
      status: 200,
      headers: {
        ...rateLimitHeaders(rl),
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
