import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { safeJsonParseArray } from "@/lib/security";
import type { ProgramCandidate } from "@/lib/recommender";

const CATALOG_TAG = "catalog";
const CATALOG_REVALIDATE_SEC = 86400;
const useCatalogCache = !process.env.VITEST && process.env.STATIC_EXPORT !== "1";

const programCandidateSelect = {
  id: true,
  slug: true,
  field: true,
  degreeName: true,
  durationMonths: true,
  intakeFall: true,
  intakeSpring: true,
  grePolicy: true,
  grePolicyNote: true,
  greQuantLow: true,
  greQuantHigh: true,
  greVerbalLow: true,
  greVerbalHigh: true,
  greAwaMin: true,
  gpaMin4: true,
  tuitionAmount: true,
  tuitionCurrency: true,
  tuitionPeriod: true,
  tuitionUsdApprox: true,
  livingCostUsdApprox: true,
  ieltsMin: true,
  toeflMin: true,
  deadlineFall: true,
  deadlineSpring: true,
  requiredDocumentsJson: true,
  scoreDataNote: true,
  sourceUrl: true,
  lastVerifiedAt: true,
  university: {
    select: {
      slug: true,
      name: true,
      shortName: true,
      city: true,
      country: true,
      tier: true,
      rankingSource: true,
      rankingDisplay: true,
      acceptanceRatePct: true,
      sourceUrl: true,
      lastVerifiedAt: true,
    },
  },
} as const;

type ProgramRow = {
  id: string;
  slug: string;
  field: string;
  degreeName: string;
  durationMonths: number;
  intakeFall: boolean;
  intakeSpring: boolean;
  grePolicy: string;
  grePolicyNote: string | null;
  greQuantLow: number | null;
  greQuantHigh: number | null;
  greVerbalLow: number | null;
  greVerbalHigh: number | null;
  greAwaMin: number | null;
  gpaMin4: number | null;
  tuitionAmount: number | null;
  tuitionCurrency: string;
  tuitionPeriod: string;
  tuitionUsdApprox: number | null;
  livingCostUsdApprox: number | null;
  ieltsMin: number | null;
  toeflMin: number | null;
  deadlineFall: string | null;
  deadlineSpring: string | null;
  requiredDocumentsJson: string;
  scoreDataNote: string | null;
  sourceUrl: string;
  lastVerifiedAt: string;
  university: {
    slug: string;
    name: string;
    shortName: string;
    city: string;
    country: string;
    tier: string;
    rankingSource: string;
    rankingDisplay: string;
    acceptanceRatePct: number | null;
    sourceUrl: string;
    lastVerifiedAt: string;
  };
};

function mapProgramCandidate(r: ProgramRow): ProgramCandidate {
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
    university: r.university,
  };
}

async function fetchProgramCandidates(): Promise<ProgramCandidate[]> {
  const rows = await prisma.program.findMany({
    select: programCandidateSelect,
    orderBy: [{ university: { name: "asc" } }, { degreeName: "asc" }],
  });
  return rows.map(mapProgramCandidate);
}

const cachedProgramCandidates = unstable_cache(
  fetchProgramCandidates,
  ["program-candidates"],
  { revalidate: CATALOG_REVALIDATE_SEC, tags: [CATALOG_TAG] },
);

export async function getProgramCandidates(): Promise<ProgramCandidate[]> {
  return useCatalogCache ? cachedProgramCandidates() : fetchProgramCandidates();
}

export async function getProgramBySlug(slug: string): Promise<ProgramCandidate | null> {
  const r = await prisma.program.findUnique({
    where: { slug },
    select: programCandidateSelect,
  });
  return r ? mapProgramCandidate(r) : null;
}

const loanProviderSelect = {
  id: true,
  slug: true,
  name: true,
  category: true,
  schemeName: true,
  currency: true,
  interestRateMinPct: true,
  interestRateMaxPct: true,
  rateType: true,
  collateralRequired: true,
  maxUnsecuredNote: true,
  maxLoanNote: true,
  processingFeeNote: true,
  moratoriumNote: true,
  repaymentTermNote: true,
  cosignerRequired: true,
  countriesCovered: true,
  eligibilitySummary: true,
  documentsJson: true,
  specialNotes: true,
  sourceUrl: true,
  lastVerifiedAt: true,
} as const;

async function fetchLoanProviders() {
  const rows = await prisma.loanProvider.findMany({
    select: loanProviderSelect,
    orderBy: [{ interestRateMinPct: "asc" }, { name: "asc" }],
  });
  return rows.map((r) => ({
    ...r,
    documents: safeJsonParseArray(r.documentsJson),
  }));
}

const cachedLoanProviders = unstable_cache(fetchLoanProviders, ["loan-providers"], {
  revalidate: CATALOG_REVALIDATE_SEC,
  tags: [CATALOG_TAG],
});

export async function getLoanProviders() {
  return useCatalogCache ? cachedLoanProviders() : fetchLoanProviders();
}

const subjectTestSelect = {
  id: true,
  slug: true,
  name: true,
  status: true,
  discontinuedAt: true,
  format: true,
  durationText: true,
  questionsText: true,
  scoreScale: true,
  feeUsd: true,
  testingWindows: true,
  topicsJson: true,
  notes: true,
  sourceUrl: true,
  lastVerifiedAt: true,
} as const;

async function fetchSubjectTests() {
  const rows = await prisma.subjectTest.findMany({
    select: subjectTestSelect,
    orderBy: [{ status: "desc" }, { name: "asc" }],
  });
  return rows.map((r) => ({
    ...r,
    topics: safeJsonParseArray(r.topicsJson),
  }));
}

const cachedSubjectTests = unstable_cache(fetchSubjectTests, ["subject-tests"], {
  revalidate: CATALOG_REVALIDATE_SEC,
  tags: [CATALOG_TAG],
});

export async function getSubjectTests() {
  return useCatalogCache ? cachedSubjectTests() : fetchSubjectTests();
}

async function fetchSiteStats() {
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

const cachedSiteStats = unstable_cache(fetchSiteStats, ["site-stats"], {
  revalidate: CATALOG_REVALIDATE_SEC,
  tags: [CATALOG_TAG],
});

export async function getSiteStats() {
  return useCatalogCache ? cachedSiteStats() : fetchSiteStats();
}

async function fetchCreditsData() {
  const [universities, loans, subjects] = await Promise.all([
    prisma.university.findMany({
      select: {
        slug: true,
        name: true,
        country: true,
        sourceUrl: true,
        lastVerifiedAt: true,
      },
      orderBy: [{ country: "asc" }, { name: "asc" }],
    }),
    prisma.loanProvider.findMany({
      select: {
        slug: true,
        name: true,
        schemeName: true,
        sourceUrl: true,
        lastVerifiedAt: true,
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
    prisma.subjectTest.findMany({
      select: { slug: true, name: true, sourceUrl: true, lastVerifiedAt: true },
      orderBy: [{ status: "desc" }, { name: "asc" }],
    }),
  ]);
  return { universities, loans, subjects };
}

const cachedCreditsData = unstable_cache(fetchCreditsData, ["credits-data"], {
  revalidate: CATALOG_REVALIDATE_SEC,
  tags: [CATALOG_TAG],
});

export async function getCreditsData() {
  return useCatalogCache ? cachedCreditsData() : fetchCreditsData();
}
