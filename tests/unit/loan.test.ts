import { describe, expect, it } from "vitest";
import {
  DEFAULT_EXCHANGE_RATES_TO_INR,
  calculateEducationLoan,
  calculateTotalCostOfStudy,
} from "@/lib/loan";

describe("Education Loan EMI & Cost Calculator", () => {
  it("matches standard bank EMI formula with 0 moratorium (₹10,00,000 at 10% for 10 yrs)", () => {
    const res = calculateEducationLoan({
      principal: 1_000_000,
      annualRatePct: 10,
      tenureYears: 10,
      moratoriumMonths: 0,
      payInterestDuringMoratorium: false,
    });
    // Known standard EMI for 10L @ 10% p.a. over 120 months = ₹13,215.07
    expect(res.monthlyEmi).toBe(13_215);
    expect(res.moratoriumSimpleInterest).toBe(0);
    expect(res.totalRepayment).toBeGreaterThan(1_580_000);
    expect(res.totalRepayment).toBeLessThan(1_590_000);
    expect(res.schedule.length).toBe(10);
    expect(res.schedule[9]?.endingBalance).toBe(0);
  });

  it("capitalizes moratorium simple interest when not paid during study", () => {
    const capitalized = calculateEducationLoan({
      principal: 4_000_000,
      annualRatePct: 10,
      tenureYears: 10,
      moratoriumMonths: 24,
      payInterestDuringMoratorium: false,
    });
    const serviced = calculateEducationLoan({
      principal: 4_000_000,
      annualRatePct: 10,
      tenureYears: 10,
      moratoriumMonths: 24,
      payInterestDuringMoratorium: true,
    });
    // 40L * 10% * 2 yrs simple interest = 8L
    expect(capitalized.moratoriumSimpleInterest).toBe(800_000);
    expect(capitalized.effectivePrincipalAtRepayment).toBe(4_800_000);
    expect(serviced.effectivePrincipalAtRepayment).toBe(4_000_000);
    expect(capitalized.monthlyEmi).toBeGreaterThan(serviced.monthlyEmi);
  });

  it("handles 0% interest cleanly without NaN", () => {
    const res = calculateEducationLoan({
      principal: 1_200_000,
      annualRatePct: 0,
      tenureYears: 10,
      moratoriumMonths: 0,
      payInterestDuringMoratorium: false,
    });
    expect(res.monthlyEmi).toBe(10_000);
    expect(res.totalInterestOverall).toBe(0);
  });

  it("calculates Total Cost of Study accurately in INR and USD", () => {
    const cost = calculateTotalCostOfStudy({
      currency: "USD",
      tuitionPerYear: 30_000,
      livingPerYear: 15_000,
      durationYears: 2,
      travelAndVisaUsd: 3_000,
      examAndAppsInr: 70_000,
      rates: DEFAULT_EXCHANGE_RATES_TO_INR,
    });
    // (60k + 30k + 3k) * 86 + 70,000 = 8,068,000
    expect(cost.totalInr).toBe(8_068_000);
    expect(cost.tuitionInr).toBe(5_160_000);
    expect(cost.livingInr).toBe(2_580_000);
  });
});
