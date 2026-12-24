import { describe, expect, it } from "vitest";
import { convertGpa, percentageToGpa4 } from "@/lib/gpa";

describe("GPA / CGPA / Percentage Converter", () => {
  it("converts 10-point CGPA using AICTE 9.5 baseline", () => {
    const res = convertGpa(8.0, "CGPA_10");
    expect(res.percentage).toBe(76);
    expect(res.cgpa10).toBe(8.0);
    expect(res.gpa4).toBeGreaterThanOrEqual(3.4);
    expect(res.gpa4).toBeLessThanOrEqual(3.6);
  });

  it("clamps extreme values safely", () => {
    expect(convertGpa(12, "CGPA_10").cgpa10).toBe(10);
    expect(convertGpa(12, "CGPA_10").percentage).toBe(95);
    expect(convertGpa(-5, "PERCENTAGE").percentage).toBe(0);
    expect(convertGpa(5.0, "GPA_4").gpa4).toBe(4);
  });

  it("maps standard percentage benchmarks accurately", () => {
    expect(percentageToGpa4(92.5)).toBeCloseTo(3.9, 1);
    expect(percentageToGpa4(85)).toBeCloseTo(3.8, 2);
    expect(percentageToGpa4(75)).toBeCloseTo(3.4, 2);
    expect(percentageToGpa4(65)).toBeCloseTo(3.0, 2);
    expect(percentageToGpa4(55)).toBeCloseTo(2.5, 2);
    expect(percentageToGpa4(40)).toBeCloseTo(2.0, 2);
  });

  it("converts 4.0 GPA back to consistent percentage and 10-pt CGPA", () => {
    const res = convertGpa(3.8, "GPA_4");
    expect(res.percentage).toBe(85);
    expect(res.cgpa10).toBeCloseTo(8.95, 2);
  });
});
