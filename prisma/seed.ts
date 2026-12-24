import { PrismaClient } from "@prisma/client";
import { UNIVERSITIES_SEED } from "./data/universities";
import { PROGRAMS_SEED } from "./data/programs";
import { LOAN_PROVIDERS_SEED } from "./data/loan-providers";
import { SUBJECT_TESTS_SEED } from "./data/subject-tests";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding GRE Compass database (idempotent upserts)...");

  // 1. Universities
  const universityMap = new Map<string, string>();
  for (const u of UNIVERSITIES_SEED) {
    const row = await prisma.university.upsert({
      where: { slug: u.slug },
      update: {
        name: u.name,
        shortName: u.shortName,
        city: u.city,
        country: u.country,
        tier: u.tier,
        isPublic: u.isPublic,
        rankingSource: u.rankingSource,
        rankingDisplay: u.rankingDisplay,
        acceptanceRatePct: u.acceptanceRatePct,
        internationalNote: u.internationalNote ?? null,
        websiteUrl: u.websiteUrl,
        sourceUrl: u.sourceUrl,
        lastVerifiedAt: u.lastVerifiedAt,
      },
      create: {
        slug: u.slug,
        name: u.name,
        shortName: u.shortName,
        city: u.city,
        country: u.country,
        tier: u.tier,
        isPublic: u.isPublic,
        rankingSource: u.rankingSource,
        rankingDisplay: u.rankingDisplay,
        acceptanceRatePct: u.acceptanceRatePct,
        internationalNote: u.internationalNote ?? null,
        websiteUrl: u.websiteUrl,
        sourceUrl: u.sourceUrl,
        lastVerifiedAt: u.lastVerifiedAt,
      },
    });
    universityMap.set(u.slug, row.id);
  }

  // 2. Programs
  for (const p of PROGRAMS_SEED) {
    const universityId = universityMap.get(p.universitySlug);
    if (!universityId) {
      throw new Error(`Missing university for program ${p.slug}: ${p.universitySlug}`);
    }
    await prisma.program.upsert({
      where: { slug: p.slug },
      update: {
        universityId,
        field: p.field,
        degreeName: p.degreeName,
        durationMonths: p.durationMonths,
        intakeFall: p.intakeFall,
        intakeSpring: p.intakeSpring,
        grePolicy: p.grePolicy,
        grePolicyNote: p.grePolicyNote ?? null,
        greQuantLow: p.greQuantLow,
        greQuantHigh: p.greQuantHigh,
        greVerbalLow: p.greVerbalLow,
        greVerbalHigh: p.greVerbalHigh,
        greAwaMin: p.greAwaMin,
        gpaMin4: p.gpaMin4,
        tuitionAmount: p.tuitionAmount,
        tuitionCurrency: p.tuitionCurrency,
        tuitionPeriod: p.tuitionPeriod,
        tuitionUsdApprox: p.tuitionUsdApprox,
        livingCostUsdApprox: p.livingCostUsdApprox,
        ieltsMin: p.ieltsMin,
        toeflMin: p.toeflMin,
        deadlineFall: p.deadlineFall,
        deadlineSpring: p.deadlineSpring,
        requiredDocumentsJson: JSON.stringify(p.requiredDocuments),
        scoreDataNote: p.scoreDataNote ?? null,
        sourceUrl: p.sourceUrl,
        lastVerifiedAt: p.lastVerifiedAt,
      },
      create: {
        slug: p.slug,
        universityId,
        field: p.field,
        degreeName: p.degreeName,
        durationMonths: p.durationMonths,
        intakeFall: p.intakeFall,
        intakeSpring: p.intakeSpring,
        grePolicy: p.grePolicy,
        grePolicyNote: p.grePolicyNote ?? null,
        greQuantLow: p.greQuantLow,
        greQuantHigh: p.greQuantHigh,
        greVerbalLow: p.greVerbalLow,
        greVerbalHigh: p.greVerbalHigh,
        greAwaMin: p.greAwaMin,
        gpaMin4: p.gpaMin4,
        tuitionAmount: p.tuitionAmount,
        tuitionCurrency: p.tuitionCurrency,
        tuitionPeriod: p.tuitionPeriod,
        tuitionUsdApprox: p.tuitionUsdApprox,
        livingCostUsdApprox: p.livingCostUsdApprox,
        ieltsMin: p.ieltsMin,
        toeflMin: p.toeflMin,
        deadlineFall: p.deadlineFall,
        deadlineSpring: p.deadlineSpring,
        requiredDocumentsJson: JSON.stringify(p.requiredDocuments),
        scoreDataNote: p.scoreDataNote ?? null,
        sourceUrl: p.sourceUrl,
        lastVerifiedAt: p.lastVerifiedAt,
      },
    });
  }

  // 3. Loan Providers
  for (const l of LOAN_PROVIDERS_SEED) {
    await prisma.loanProvider.upsert({
      where: { slug: l.slug },
      update: {
        name: l.name,
        category: l.category,
        schemeName: l.schemeName,
        currency: l.currency,
        interestRateMinPct: l.interestRateMinPct,
        interestRateMaxPct: l.interestRateMaxPct,
        rateType: l.rateType,
        collateralRequired: l.collateralRequired,
        maxUnsecuredNote: l.maxUnsecuredNote,
        maxLoanNote: l.maxLoanNote,
        processingFeeNote: l.processingFeeNote,
        moratoriumNote: l.moratoriumNote,
        repaymentTermNote: l.repaymentTermNote,
        cosignerRequired: l.cosignerRequired,
        countriesCovered: l.countriesCovered,
        eligibilitySummary: l.eligibilitySummary,
        documentsJson: JSON.stringify(l.documents),
        specialNotes: l.specialNotes ?? null,
        sourceUrl: l.sourceUrl,
        lastVerifiedAt: l.lastVerifiedAt,
      },
      create: {
        slug: l.slug,
        name: l.name,
        category: l.category,
        schemeName: l.schemeName,
        currency: l.currency,
        interestRateMinPct: l.interestRateMinPct,
        interestRateMaxPct: l.interestRateMaxPct,
        rateType: l.rateType,
        collateralRequired: l.collateralRequired,
        maxUnsecuredNote: l.maxUnsecuredNote,
        maxLoanNote: l.maxLoanNote,
        processingFeeNote: l.processingFeeNote,
        moratoriumNote: l.moratoriumNote,
        repaymentTermNote: l.repaymentTermNote,
        cosignerRequired: l.cosignerRequired,
        countriesCovered: l.countriesCovered,
        eligibilitySummary: l.eligibilitySummary,
        documentsJson: JSON.stringify(l.documents),
        specialNotes: l.specialNotes ?? null,
        sourceUrl: l.sourceUrl,
        lastVerifiedAt: l.lastVerifiedAt,
      },
    });
  }

  // 4. Subject Tests
  for (const s of SUBJECT_TESTS_SEED) {
    await prisma.subjectTest.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        status: s.status,
        discontinuedAt: s.discontinuedAt ?? null,
        format: s.format,
        durationText: s.durationText ?? null,
        questionsText: s.questionsText ?? null,
        scoreScale: s.scoreScale,
        feeUsd: s.feeUsd,
        testingWindows: s.testingWindows ?? null,
        topicsJson: JSON.stringify(s.topics),
        notes: s.notes,
        sourceUrl: s.sourceUrl,
        lastVerifiedAt: s.lastVerifiedAt,
      },
      create: {
        slug: s.slug,
        name: s.name,
        status: s.status,
        discontinuedAt: s.discontinuedAt ?? null,
        format: s.format,
        durationText: s.durationText ?? null,
        questionsText: s.questionsText ?? null,
        scoreScale: s.scoreScale,
        feeUsd: s.feeUsd,
        testingWindows: s.testingWindows ?? null,
        topicsJson: JSON.stringify(s.topics),
        notes: s.notes,
        sourceUrl: s.sourceUrl,
        lastVerifiedAt: s.lastVerifiedAt,
      },
    });
  }

  console.log(
    `Done: ${UNIVERSITIES_SEED.length} universities, ${PROGRAMS_SEED.length} programs, ${LOAN_PROVIDERS_SEED.length} loan providers, ${SUBJECT_TESTS_SEED.length} subject tests.`,
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
