import { prisma } from "@/lib/db";
import { safeJsonParseArray } from "@/lib/security";
import type { ProgramCandidate } from "@/lib/recommender";

export async function getProgramCandidates(): Promise<ProgramCandidate[]> {
  const rows = await prisma.program.findMany({
    include: { university: true },
    orderBy: [{ university: { name: "asc" } }, { degreeName: "asc" }],
  });

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    field: r.field,
    degreeName: r.degreeName,
    durationMonths: r.durationMonths,
    intakeFall: r.intakeFall,
    intakeSpring: r.intakeSpring,
    grePolicy: r.grePolicy,
    grePolicyNote: r.grePolicyNote,
    greQuantLow: r.greQuantLow,
    greQuantHigh: r.greQuantHigh,
    greVerbalLow: r.greVerbalLow,
    greVerbalHigh: r.greVerbalHigh,
    greAwaMin: r.greAwaMin,
    gpaMin4: r.gpaMin4,
    tuitionAmount: r.tuitionAmount,
    tuitionCurrency: r.tuitionCurrency,
    tuitionPeriod: r.tuitionPeriod,
    tuitionUsdApprox: r.tuitionUsdApprox,
    livingCostUsdApprox: r.livingCostUsdApprox,
    ieltsMin: r.ieltsMin,
    toeflMin: r.toeflMin,
    deadlineFall: r.deadlineFall,
    deadlineSpring: r.deadlineSpring,
    requiredDocuments: safeJsonParseArray(r.requiredDocumentsJson),
    scoreDataNote: r.scoreDataNote,
    sourceUrl: r.sourceUrl,
    lastVerifiedAt: r.lastVerifiedAt,
    university: {
      slug: r.university.slug,
      name: r.university.name,
      shortName: r.university.shortName,
      city: r.university.city,
      country: r.university.country,
      tier: r.university.tier,
      rankingSource: r.university.rankingSource,
      rankingDisplay: r.university.rankingDisplay,
      acceptanceRatePct: r.university.acceptanceRatePct,
      sourceUrl: r.university.sourceUrl,
      lastVerifiedAt: r.university.lastVerifiedAt,
    },
  }));
}

export async function getProgramBySlug(slug: string): Promise<ProgramCandidate | null> {
  const r = await prisma.program.findUnique({
    where: { slug },
    include: { university: true },
  });
  if (!r) return null;
  return {
    id: r.id,
    slug: r.slug,
    field: r.field,
    degreeName: r.degreeName,
    durationMonths: r.durationMonths,
    intakeFall: r.intakeFall,
    intakeSpring: r.intakeSpring,
    grePolicy: r.grePolicy,
    grePolicyNote: r.grePolicyNote,
    greQuantLow: r.greQuantLow,
    greQuantHigh: r.greQuantHigh,
    greVerbalLow: r.greVerbalLow,
    greVerbalHigh: r.greVerbalHigh,
    greAwaMin: r.greAwaMin,
    gpaMin4: r.gpaMin4,
    tuitionAmount: r.tuitionAmount,
    tuitionCurrency: r.tuitionCurrency,
    tuitionPeriod: r.tuitionPeriod,
    tuitionUsdApprox: r.tuitionUsdApprox,
    livingCostUsdApprox: r.livingCostUsdApprox,
    ieltsMin: r.ieltsMin,
    toeflMin: r.toeflMin,
    deadlineFall: r.deadlineFall,
    deadlineSpring: r.deadlineSpring,
    requiredDocuments: safeJsonParseArray(r.requiredDocumentsJson),
    scoreDataNote: r.scoreDataNote,
    sourceUrl: r.sourceUrl,
    lastVerifiedAt: r.lastVerifiedAt,
    university: {
      slug: r.university.slug,
      name: r.university.name,
      shortName: r.university.shortName,
      city: r.university.city,
      country: r.university.country,
      tier: r.university.tier,
      rankingSource: r.university.rankingSource,
      rankingDisplay: r.university.rankingDisplay,
      acceptanceRatePct: r.university.acceptanceRatePct,
      sourceUrl: r.university.sourceUrl,
      lastVerifiedAt: r.university.lastVerifiedAt,
    },
  };
}

export async function getSiteStats() {
  const [universities, programs, loanProviders, subjectTests, latestUni] =
    await Promise.all([
      prisma.university.count(),
      prisma.program.count(),
      prisma.loanProvider.count(),
      prisma.subjectTest.count({ where: { status: "OFFERED" } }),
      prisma.university.findFirst({
        orderBy: { lastVerifiedAt: "desc" },
        select: { lastVerifiedAt: true },
      }),
    ]);

  return {
    universities,
    programs,
    loanProviders,
    offeredSubjectTests: subjectTests,
    latestVerifiedAt: latestUni?.lastVerifiedAt ?? "Not available",
  };
}
