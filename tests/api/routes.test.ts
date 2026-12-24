import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { __resetRateLimiterForTests } from "@/lib/security";
import { GET as getProgramDetail } from "@/app/api/programs/[slug]/route";
import { POST as postRecommend } from "@/app/api/recommend/route";
import { POST as postRevalidate } from "@/app/api/revalidate/route";
import { GET as getLoans } from "@/app/api/loans/route";

describe("API Route Integration Tests", () => {
  beforeEach(() => {
    __resetRateLimiterForTests();
  });

  it("returns 400 on invalid program slug and 404 on unknown slug", async () => {
    const badReq = new NextRequest("http://localhost:3000/api/programs/BAD_SLUG!!");
    const badRes = await getProgramDetail(badReq, {
      params: Promise.resolve({ slug: "BAD_SLUG!!" }),
    });
    expect(badRes.status).toBe(400);

    const missingReq = new NextRequest(
      "http://localhost:3000/api/programs/does-not-exist-xyz",
    );
    const missingRes = await getProgramDetail(missingReq, {
      params: Promise.resolve({ slug: "does-not-exist-xyz" }),
    });
    expect(missingRes.status).toBe(404);
  });

  it("returns 400 on invalid recommender payloads and no-store on valid requests", async () => {
    const badReq = new NextRequest("http://localhost:3000/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({
        notTakingGre: false,
        greQuant: 999, // invalid!
        gpaScale: "GPA_4",
        gpaValue: 5.5, // invalid!
        field: "Computer Science",
        countries: ["USA"],
      }),
    });
    const badRes = await postRecommend(badReq);
    expect(badRes.status).toBe(400);

    const okReq = new NextRequest("http://localhost:3000/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({
        notTakingGre: true,
        gpaScale: "CGPA_10",
        gpaValue: 8.5,
        field: "Computer Science",
        countries: ["USA", "Germany"],
        intake: "FALL",
      }),
    });
    const okRes = await postRecommend(okReq);
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("Cache-Control")).toContain("no-store");
    const json = await okRes.json();
    expect(json.totalMatched).toBeGreaterThan(0);
  });

  it("enforces rate limiting (429 + Retry-After) on /api/recommend", async () => {
    const makeReq = () =>
      new NextRequest("http://localhost:3000/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.99",
        },
        body: JSON.stringify({
          notTakingGre: true,
          gpaScale: "GPA_4",
          gpaValue: 3.5,
          field: "Computer Science",
          countries: ["USA"],
        }),
      });

    let lastStatus = 200;
    let retryAfter: string | null = null;
    for (let i = 0; i < 31; i++) {
      const res = await postRecommend(makeReq());
      lastStatus = res.status;
      retryAfter = res.headers.get("Retry-After");
    }
    expect(lastStatus).toBe(429);
    expect(Number(retryAfter)).toBeGreaterThan(0);
  });

  it("protects /api/revalidate with bearer secret (401)", async () => {
    const req = new NextRequest("http://localhost:3000/api/revalidate", {
      method: "POST",
      headers: { Authorization: "Bearer wrong-token" },
    });
    const res = await postRevalidate(req);
    expect(res.status).toBe(401);
  });

  it("returns verified loan providers from /api/loans and rejects invalid category", async () => {
    const okRes = await getLoans(
      new NextRequest("http://localhost:3000/api/loans?category=INTERNATIONAL"),
    );
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.count).toBeGreaterThanOrEqual(2);

    const badRes = await getLoans(
      new NextRequest("http://localhost:3000/api/loans?category=INVALID"),
    );
    expect(badRes.status).toBe(400);
  });
});
