import { describe, expect, it } from "vitest";
import {
  classifyProgram,
  recommendPrograms,
  type ProgramCandidate,
} from "@/lib/recommender";

function makeCandidate(overrides: Partial<ProgramCandidate> = {}): ProgramCandidate {
  return {
    id: "p1",
    slug: "sample-program",
    field: "Computer Science",
    degreeName: "MS in Computer Science",
    durationMonths: 24,
    intakeFall: true,
    intakeSpring: true,
    grePolicy: "REQUIRED",
    grePolicyNote: null,
    greQuantLow: 162,
    greQuantHigh: 168,
    greVerbalLow: 152,
    greVerbalHigh: 160,
    greAwaMin: 3.5,
    gpaMin4: 3.0,
    tuitionAmount: 30000,
    tuitionCurrency: "USD",
    tuitionPeriod: "YEAR",
    tuitionUsdApprox: 30000,
    livingCostUsdApprox: 15000,
    ieltsMin: 6.5,
    toeflMin: 80,
    deadlineFall: "Dec 15",
    deadlineSpring: "Sep 1",
    requiredDocuments: ["SOP", "LORs"],
    scoreDataNote: null,
    sourceUrl: "https://example.edu/cs",
    lastVerifiedAt: "2026-12-24",
    university: {
      slug: "sample-uni",
      name: "Sample University",
      shortName: "SampleU",
      city: "Austin",
      country: "USA",
      tier: "STRONG",
      rankingSource: "Official",
      rankingDisplay: "Strong",
      acceptanceRatePct: null,
      sourceUrl: "https://example.edu",
      lastVerifiedAt: "2026-12-24",
    },
    ...overrides,
  };
}

describe("University Recommender Rules", () => {
  it("flags GRE Not Considered and ignores missing GRE score", () => {
    const p = makeCandidate({
      grePolicy: "NOT_ACCEPTED",
      greQuantLow: null,
      greQuantHigh: null,
    });
    const res = classifyProgram(
      p,
      {
        notTakingGre: true,
        gpaScale: "GPA_4",
        gpaValue: 3.6,
        field: "Computer Science",
        countries: ["USA"],
        intake: "FALL",
        workExperienceYears: 0,
        researchPapers: 0,
        englishTest: "NONE",
      },
      3.6,
    );
    expect(res.flags).toContain("GRE Not Considered");
    expect(res.bucket).toBe("SAFE");
  });

  it("classifies high-score match as SAFE on accessible/strong and TARGET at most on selective", () => {
    const selective = makeCandidate({
      university: { ...makeCandidate().university, tier: "SELECTIVE" },
    });
    const strong = makeCandidate();
    const resSel = classifyProgram(
      selective,
      {
        notTakingGre: false,
        greQuant: 170,
        greVerbal: 165,
        greAwa: 5,
        gpaScale: "GPA_4",
        gpaValue: 3.9,
        field: "Computer Science",
        countries: ["USA"],
        intake: "FALL",
        workExperienceYears: 1,
        researchPapers: 2,
        englishTest: "NONE",
      },
      3.9,
    );
    expect(resSel.bucket).toBe("TARGET"); // never labels Selective as Safe
    expect(resSel.reasons.some((r) => r.includes("Quant (170)"))).toBe(true);

    const resStrong = classifyProgram(
      strong,
      {
        notTakingGre: false,
        greQuant: 170,
        greVerbal: 165,
        greAwa: 5,
        gpaScale: "GPA_4",
        gpaValue: 3.9,
        field: "Computer Science",
        countries: ["USA"],
        intake: "FALL",
        workExperienceYears: 1,
        researchPapers: 0,
        englishTest: "NONE",
      },
      3.9,
    );
    expect(resStrong.bucket).toBe("SAFE");
  });

  it("groups and flags over-budget programs cleanly without dropping them", () => {
    const out = recommendPrograms([makeCandidate({ tuitionUsdApprox: 55000 })], {
      notTakingGre: false,
      greQuant: 160,
      greVerbal: 150,
      greAwa: 3.5,
      gpaScale: "GPA_4",
      gpaValue: 3.1,
      field: "Computer Science",
      countries: ["USA"],
      budgetMaxUsdPerYear: 30000,
      intake: "FALL",
      workExperienceYears: 0,
      researchPapers: 0,
      englishTest: "NONE",
    });
    expect(out.totalMatched).toBe(1);
    const item = [...out.ambitious, ...out.target, ...out.safe][0];
    expect(item?.withinBudget).toBe(false);
    expect(item?.flags).toContain("Above Tuition Budget");
  });
});
