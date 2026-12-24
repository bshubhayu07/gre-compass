import { UNIVERSITIES_SEED } from "../prisma/data/universities";
import { PROGRAMS_SEED } from "../prisma/data/programs";
import { LOAN_PROVIDERS_SEED } from "../prisma/data/loan-providers";
import { SUBJECT_TESTS_SEED } from "../prisma/data/subject-tests";
import {
  seedUniversitySchema,
  seedProgramSchema,
  seedLoanProviderSchema,
  seedSubjectTestSchema,
} from "../src/lib/validation";
import { isRecordStale } from "../src/lib/format";

export interface ValidationReport {
  ok: boolean;
  errors: string[];
  warnings: string[];
  counts: {
    universities: number;
    programs: number;
    loanProviders: number;
    subjectTests: number;
    countries: number;
    fields: number;
    staleRecords: number;
  };
}

export function validateSeedDataset(
  input: {
    universities: readonly unknown[];
    programs: readonly unknown[];
    loanProviders: readonly unknown[];
    subjectTests: readonly unknown[];
  },
  referenceDate: Date = new Date(),
): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  let staleRecords = 0;

  const uniSlugs = new Set<string>();
  const countries = new Set<string>();

  for (const raw of input.universities) {
    const parsed = seedUniversitySchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(
        `University invalid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")}`,
      );
      continue;
    }
    const u = parsed.data;
    if (uniSlugs.has(u.slug)) errors.push(`Duplicate university slug: ${u.slug}`);
    uniSlugs.add(u.slug);
    countries.add(u.country);
    if (isRecordStale(u.lastVerifiedAt, referenceDate)) {
      staleRecords++;
      warnings.push(
        `Stale university record (>90 days): ${u.slug} (${u.lastVerifiedAt})`,
      );
    }
  }

  const programSlugs = new Set<string>();
  const fields = new Set<string>();

  for (const raw of input.programs) {
    const parsed = seedProgramSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(
        `Program invalid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")}`,
      );
      continue;
    }
    const p = parsed.data;
    if (programSlugs.has(p.slug)) errors.push(`Duplicate program slug: ${p.slug}`);
    programSlugs.add(p.slug);
    fields.add(p.field);

    if (!uniSlugs.has(p.universitySlug)) {
      errors.push(
        `Program ${p.slug} references missing universitySlug: ${p.universitySlug}`,
      );
    }
    if (
      p.greQuantLow !== null &&
      p.greQuantHigh !== null &&
      p.greQuantLow > p.greQuantHigh
    ) {
      errors.push(`Program ${p.slug} has greQuantLow > greQuantHigh`);
    }
    if (
      p.greVerbalLow !== null &&
      p.greVerbalHigh !== null &&
      p.greVerbalLow > p.greVerbalHigh
    ) {
      errors.push(`Program ${p.slug} has greVerbalLow > greVerbalHigh`);
    }
    if (isRecordStale(p.lastVerifiedAt, referenceDate)) {
      staleRecords++;
      warnings.push(`Stale program record (>90 days): ${p.slug} (${p.lastVerifiedAt})`);
    }
  }

  const loanSlugs = new Set<string>();
  for (const raw of input.loanProviders) {
    const parsed = seedLoanProviderSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(
        `LoanProvider invalid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")}`,
      );
      continue;
    }
    const l = parsed.data;
    if (loanSlugs.has(l.slug)) errors.push(`Duplicate loan provider slug: ${l.slug}`);
    loanSlugs.add(l.slug);
    if (l.interestRateMaxPct !== null && l.interestRateMinPct > l.interestRateMaxPct) {
      errors.push(`LoanProvider ${l.slug} has min rate > max rate`);
    }
    if (isRecordStale(l.lastVerifiedAt, referenceDate)) {
      staleRecords++;
      warnings.push(
        `Stale loan provider record (>90 days): ${l.slug} (${l.lastVerifiedAt})`,
      );
    }
  }

  const subjectSlugs = new Set<string>();
  for (const raw of input.subjectTests) {
    const parsed = seedSubjectTestSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(
        `SubjectTest invalid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")}`,
      );
      continue;
    }
    const s = parsed.data;
    if (subjectSlugs.has(s.slug)) errors.push(`Duplicate subject test slug: ${s.slug}`);
    subjectSlugs.add(s.slug);
    if (isRecordStale(s.lastVerifiedAt, referenceDate)) {
      staleRecords++;
      warnings.push(
        `Stale subject test record (>90 days): ${s.slug} (${s.lastVerifiedAt})`,
      );
    }
  }

  // Minimum coverage requirements
  if (uniSlugs.size < 40)
    errors.push(`Expected >= 40 universities, found ${uniSlugs.size}`);
  if (fields.size < 8) errors.push(`Expected >= 8 fields of study, found ${fields.size}`);
  if (loanSlugs.size < 8)
    errors.push(`Expected >= 8 loan providers, found ${loanSlugs.size}`);

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    counts: {
      universities: uniSlugs.size,
      programs: programSlugs.size,
      loanProviders: loanSlugs.size,
      subjectTests: subjectSlugs.size,
      countries: countries.size,
      fields: fields.size,
      staleRecords,
    },
  };
}

// Run when executed directly via tsx scripts/validate-data.ts
const isDirectRun =
  process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/validate-data.ts") ?? false;

if (isDirectRun) {
  const report = validateSeedDataset({
    universities: UNIVERSITIES_SEED,
    programs: PROGRAMS_SEED,
    loanProviders: LOAN_PROVIDERS_SEED,
    subjectTests: SUBJECT_TESTS_SEED,
  });

  console.log("Dataset Validation Summary:", JSON.stringify(report.counts, null, 2));

  if (report.warnings.length > 0) {
    console.warn(`\nWarnings (${report.warnings.length}):`);
    for (const w of report.warnings) console.warn(`  - ${w}`);
  }

  if (!report.ok) {
    console.error(`\nValidation FAILED (${report.errors.length} error(s)):`);
    for (const e of report.errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(
    "\nAll seed records passed strict schema, URL, range, and coverage checks.",
  );
}
