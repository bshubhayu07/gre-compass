import { convertGpa } from "@/lib/gpa";
import type { RecommendRequestInput } from "@/lib/validation";

export type MatchBucket = "AMBITIOUS" | "TARGET" | "SAFE";

export interface ProgramCandidate {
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
  requiredDocuments: string[];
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
}

export interface RecommendedProgram extends ProgramCandidate {
  bucket: MatchBucket;
  reasons: string[];
  flags: string[];
  withinBudget: boolean | null;
  dataTransparencyNote: string;
}

export interface RecommendationOutput {
  convertedGpa: ReturnType<typeof convertGpa>;
  ambitious: RecommendedProgram[];
  target: RecommendedProgram[];
  safe: RecommendedProgram[];
  totalMatched: number;
  methodologySummary: string;
  disclaimer: string;
}

/**
 * Tier baseline GPA thresholds used ONLY when a program does not publish
 * an official minimum/typical GPA or GRE range. Clearly disclosed in UI.
 */
function tierGpaBenchmark(tier: string): { strong: number; competitive: number } {
  switch (tier) {
    case "SELECTIVE":
      return { strong: 3.75, competitive: 3.45 };
    case "STRONG":
      return { strong: 3.45, competitive: 3.1 };
    default:
      return { strong: 3.1, competitive: 2.75 };
  }
}

export function classifyProgram(
  program: ProgramCandidate,
  input: RecommendRequestInput,
  userGpa4: number,
): RecommendedProgram {
  const reasons: string[] = [];
  const flags: string[] = [];

  // Positive / negative discrete signal counter (transparent rules — no magic ML weights)
  let signalPoints = 0;

  // 1. GRE Policy & Score comparison
  const hasGre =
    !input.notTakingGre &&
    input.greQuant !== null &&
    input.greQuant !== undefined &&
    input.greVerbal !== null &&
    input.greVerbal !== undefined;

  if (program.grePolicy === "NOT_ACCEPTED") {
    flags.push("GRE Not Considered");
    reasons.push(
      "This program does not consider GRE scores; admissions focuses on GPA, projects, SOP, and LORs.",
    );
  } else if (program.grePolicy === "OPTIONAL") {
    flags.push("GRE Optional");
    if (input.notTakingGre) {
      reasons.push("GRE is optional here, so applying without a score is supported.");
    } else if (hasGre && program.greQuantLow !== null && program.greQuantHigh !== null) {
      const q = input.greQuant!;
      if (q >= program.greQuantHigh) {
        signalPoints += 1;
        reasons.push(
          `GRE is optional, and your Quant (${q}) is at or above the reported typical range (${program.greQuantLow}–${program.greQuantHigh}) — submitting it may help.`,
        );
      } else if (q >= program.greQuantLow) {
        reasons.push(
          `GRE is optional; your Quant (${q}) sits inside the typical reported range (${program.greQuantLow}–${program.greQuantHigh}).`,
        );
      } else {
        reasons.push(
          `GRE is optional; your Quant (${q}) is below the typical range (${program.greQuantLow}–${program.greQuantHigh}), so consider applying test-optional.`,
        );
      }
    } else if (hasGre) {
      reasons.push(
        "GRE is optional and no official admitted score range is published. Submit your score only if it strengthens your profile.",
      );
    }
  } else if (
    program.grePolicy === "REQUIRED" ||
    program.grePolicy === "STRONGLY_RECOMMENDED"
  ) {
    if (program.grePolicy === "STRONGLY_RECOMMENDED") {
      flags.push("GRE Strongly Recommended");
    } else {
      flags.push("GRE Required");
    }

    if (input.notTakingGre || !hasGre) {
      signalPoints -= 2;
      reasons.push(
        program.grePolicy === "REQUIRED"
          ? "This program requires a GRE score, so you would need to take the exam to apply."
          : "GRE is strongly recommended here; skipping it typically makes admission harder.",
      );
    } else {
      const q = input.greQuant!;
      const v = input.greVerbal!;
      const awa = input.greAwa ?? null;

      if (program.greQuantLow !== null && program.greQuantHigh !== null) {
        if (q >= program.greQuantHigh) {
          signalPoints += 1;
          reasons.push(
            `Your Quant (${q}) is at or above the typical admitted range (${program.greQuantLow}–${program.greQuantHigh}).`,
          );
        } else if (q >= program.greQuantLow) {
          reasons.push(
            `Your Quant (${q}) falls within the typical admitted range (${program.greQuantLow}–${program.greQuantHigh}).`,
          );
        } else {
          signalPoints -= 1;
          reasons.push(
            `Your Quant (${q}) is below the typical admitted range (${program.greQuantLow}–${program.greQuantHigh}).`,
          );
        }
      } else {
        reasons.push(
          "Official admitted GRE Quant range is not published by this program.",
        );
      }

      if (program.greVerbalLow !== null && program.greVerbalHigh !== null) {
        if (v >= program.greVerbalHigh) {
          signalPoints += 1;
          reasons.push(
            `Your Verbal (${v}) is at or above the typical admitted range (${program.greVerbalLow}–${program.greVerbalHigh}).`,
          );
        } else if (v >= program.greVerbalLow) {
          reasons.push(
            `Your Verbal (${v}) is within the typical admitted range (${program.greVerbalLow}–${program.greVerbalHigh}).`,
          );
        } else {
          signalPoints -= 1;
          reasons.push(
            `Your Verbal (${v}) is below the typical admitted range (${program.greVerbalLow}–${program.greVerbalHigh}).`,
          );
        }
      }

      if (awa !== null && program.greAwaMin !== null) {
        if (awa < program.greAwaMin) {
          signalPoints -= 1;
          reasons.push(
            `Your AWA (${awa.toFixed(1)}) is below the listed guideline (${program.greAwaMin.toFixed(1)}).`,
          );
        }
      }
    }
  }

  // 2. GPA comparison (published minimum when available, else documented tier benchmark)
  const benchmark = tierGpaBenchmark(program.university.tier);
  if (program.gpaMin4 !== null) {
    const gap = userGpa4 - program.gpaMin4;
    if (gap >= 0.45) {
      signalPoints += 2;
      reasons.push(
        `Your converted GPA (${userGpa4.toFixed(2)}/4.0) is comfortably above the published minimum (${program.gpaMin4.toFixed(2)}).`,
      );
    } else if (gap >= 0.15) {
      signalPoints += 1;
      reasons.push(
        `Your converted GPA (${userGpa4.toFixed(2)}/4.0) is above the published minimum (${program.gpaMin4.toFixed(2)}).`,
      );
    } else if (gap >= 0) {
      reasons.push(
        `Your converted GPA (${userGpa4.toFixed(2)}/4.0) meets the listed minimum (${program.gpaMin4.toFixed(2)}), though selectivity is often higher.`,
      );
    } else {
      signalPoints -= 2;
      reasons.push(
        `Your converted GPA (${userGpa4.toFixed(2)}/4.0) is below the listed minimum (${program.gpaMin4.toFixed(2)}).`,
      );
    }
  } else {
    if (userGpa4 >= benchmark.strong) {
      signalPoints += 1;
      reasons.push(
        `Your converted GPA (${userGpa4.toFixed(2)}/4.0) aligns well with ${program.university.tier.toLowerCase()}-tier international programs.`,
      );
    } else if (userGpa4 < benchmark.competitive) {
      signalPoints -= 1;
      reasons.push(
        `Your converted GPA (${userGpa4.toFixed(2)}/4.0) is below the typical benchmark (~${benchmark.competitive.toFixed(2)}) for this tier.`,
      );
    } else {
      reasons.push(
        `No official GPA minimum is published; your converted GPA (${userGpa4.toFixed(2)}/4.0) falls in the competitive band for this tier.`,
      );
    }
  }

  // 3. Optional holistic boosters (clearly disclosed)
  if ((input.researchPapers ?? 0) >= 1 && program.university.tier === "SELECTIVE") {
    signalPoints += 1;
    reasons.push(
      `${input.researchPapers} research paper(s) help strengthen holistic applications for selective programs.`,
    );
  }
  if ((input.workExperienceYears ?? 0) >= 2 && program.field === "Business Analytics") {
    signalPoints += 1;
    reasons.push(
      `${input.workExperienceYears} yrs work experience is especially valued for analytics programs.`,
    );
  }

  // 4. English test check (informational flag — never blocks listing)
  if (
    input.englishTest === "IELTS" &&
    input.englishScore !== null &&
    input.englishScore !== undefined
  ) {
    if (program.ieltsMin !== null && input.englishScore < program.ieltsMin) {
      flags.push(`IELTS below ${program.ieltsMin}`);
      reasons.push(
        `Your IELTS (${input.englishScore}) is below the listed minimum (${program.ieltsMin}).`,
      );
    }
  }
  if (
    input.englishTest === "TOEFL" &&
    input.englishScore !== null &&
    input.englishScore !== undefined
  ) {
    if (program.toeflMin !== null && input.englishScore < program.toeflMin) {
      flags.push(`TOEFL below ${program.toeflMin}`);
      reasons.push(
        `Your TOEFL (${input.englishScore}) is below the listed minimum (${program.toeflMin}).`,
      );
    }
  }

  // 5. Budget check (annualized tuition in USD approximate)
  let withinBudget: boolean | null = null;
  if (
    input.budgetMaxUsdPerYear !== null &&
    input.budgetMaxUsdPerYear !== undefined &&
    program.tuitionUsdApprox !== null
  ) {
    const annualUsd =
      program.tuitionPeriod === "PROGRAM"
        ? Math.round(program.tuitionUsdApprox / Math.max(1, program.durationMonths / 12))
        : program.tuitionUsdApprox;
    withinBudget = annualUsd <= input.budgetMaxUsdPerYear;
    if (!withinBudget) {
      flags.push("Above Tuition Budget");
    }
  }

  // 6. Transparent bucket mapping (tier + discrete signal points)
  let bucket: MatchBucket;
  if (program.university.tier === "SELECTIVE") {
    if (signalPoints >= 3) bucket = "TARGET";
    else bucket = "AMBITIOUS";
  } else if (program.university.tier === "STRONG") {
    if (signalPoints >= 2) bucket = "SAFE";
    else if (signalPoints >= -1) bucket = "TARGET";
    else bucket = "AMBITIOUS";
  } else {
    // ACCESSIBLE
    if (signalPoints >= 0) bucket = "SAFE";
    else if (signalPoints >= -2) bucket = "TARGET";
    else bucket = "AMBITIOUS";
  }

  const hasPublishedGreRange =
    program.greQuantLow !== null || program.greVerbalLow !== null;
  const dataTransparencyNote = hasPublishedGreRange
    ? (program.scoreDataNote ??
      "Compared against published typical score ranges and GPA guidelines.")
    : (program.scoreDataNote ??
      "Exact admitted GRE ranges are not officially published; bucket uses university tier, GRE policy, and GPA rules.");

  return {
    ...program,
    bucket,
    reasons,
    flags,
    withinBudget,
    dataTransparencyNote,
  };
}

export function recommendPrograms(
  candidates: ProgramCandidate[],
  input: RecommendRequestInput,
): RecommendationOutput {
  const convertedGpa = convertGpa(input.gpaValue, input.gpaScale);

  const filtered = candidates.filter((p) => {
    const matchesCountry = input.countries.includes(
      p.university.country as (typeof input.countries)[number],
    );
    const matchesField =
      input.field === "ALL" || p.field.toLowerCase() === input.field.toLowerCase();
    const matchesIntake =
      input.intake === "EITHER" ||
      (input.intake === "FALL" && p.intakeFall) ||
      (input.intake === "SPRING" && p.intakeSpring);
    return matchesCountry && matchesField && matchesIntake;
  });

  const classified = filtered.map((p) => classifyProgram(p, input, convertedGpa.gpa4));

  // Order within each bucket: in-budget first, then GRE-friendly when not taking GRE, then name
  const sortBucket = (a: RecommendedProgram, b: RecommendedProgram) => {
    const aBudget = a.withinBudget === false ? 1 : 0;
    const bBudget = b.withinBudget === false ? 1 : 0;
    if (aBudget !== bBudget) return aBudget - bBudget;
    return a.university.name.localeCompare(b.university.name);
  };

  const ambitious = classified.filter((c) => c.bucket === "AMBITIOUS").sort(sortBucket);
  const target = classified.filter((c) => c.bucket === "TARGET").sort(sortBucket);
  const safe = classified.filter((c) => c.bucket === "SAFE").sort(sortBucket);

  return {
    convertedGpa,
    ambitious,
    target,
    safe,
    totalMatched: classified.length,
    methodologySummary:
      "Grouped using transparent rules comparing your converted GPA (4.0 scale) and GRE scores against each program's published policy, score ranges (when disclosed), and selectivity tier — no opaque ML predictions.",
    disclaimer:
      "Guidance only, not an admission prediction or guarantee. Holistic factors (SOP, LORs, projects, interviews, and seat availability) strongly influence outcomes.",
  };
}
