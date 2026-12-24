import { describe, expect, it } from "vitest";
import { validateSeedDataset } from "../../scripts/validate-data";
import { UNIVERSITIES_SEED } from "../../prisma/data/universities";
import { PROGRAMS_SEED } from "../../prisma/data/programs";
import { LOAN_PROVIDERS_SEED } from "../../prisma/data/loan-providers";
import { SUBJECT_TESTS_SEED } from "../../prisma/data/subject-tests";

describe("Data Validator", () => {
  it("passes on the real repository seed dataset", () => {
    const report = validateSeedDataset({
      universities: UNIVERSITIES_SEED,
      programs: PROGRAMS_SEED,
      loanProviders: LOAN_PROVIDERS_SEED,
      subjectTests: SUBJECT_TESTS_SEED,
    });
    expect(report.ok).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.counts.universities).toBeGreaterThanOrEqual(40);
    expect(report.counts.fields).toBeGreaterThanOrEqual(8);
    expect(report.counts.loanProviders).toBeGreaterThanOrEqual(8);
  });

  it("rejects out-of-range GRE scores, non-https URLs, SSRF URLs, and duplicates", () => {
    const badProgram = {
      ...PROGRAMS_SEED[0],
      slug: "bad-gre",
      greQuantLow: 120, // invalid < 130
      sourceUrl: "http://127.0.0.1/evil",
    };
    const badUni = {
      ...UNIVERSITIES_SEED[0],
      sourceUrl: "https://localhost:3000/bad",
    };
    const report = validateSeedDataset({
      universities: [UNIVERSITIES_SEED[0], UNIVERSITIES_SEED[0], badUni], // duplicate slug + unsafe url
      programs: [badProgram],
      loanProviders: [],
      subjectTests: [],
    });
    expect(report.ok).toBe(false);
    expect(report.errors.some((e) => e.includes("https"))).toBe(true);
    expect(report.errors.some((e) => e.includes("Duplicate"))).toBe(true);
  });

  it("warns on records older than 90 days", () => {
    const oldDate = new Date("2027-06-01T00:00:00Z"); // >90 days after 2026-12-24
    const report = validateSeedDataset(
      {
        universities: UNIVERSITIES_SEED,
        programs: PROGRAMS_SEED,
        loanProviders: LOAN_PROVIDERS_SEED,
        subjectTests: SUBJECT_TESTS_SEED,
      },
      oldDate,
    );
    expect(report.ok).toBe(true);
    expect(report.counts.staleRecords).toBeGreaterThan(0);
    expect(report.warnings.length).toBeGreaterThan(0);
  });
});
