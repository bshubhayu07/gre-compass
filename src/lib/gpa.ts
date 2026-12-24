export type GpaScale = "PERCENTAGE" | "CGPA_10" | "GPA_4";

export interface GpaConversionResult {
  inputValue: number;
  inputScale: GpaScale;
  gpa4: number;
  cgpa10: number;
  percentage: number;
  note: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Transparent, documented GPA/percentage conversion for Indian applicants.
 *
 * Assumptions (always disclosed in UI and on /how-it-works):
 * - Indian 10-point CGPA -> Percentage: AICTE/CBSE common baseline: CGPA * 9.5 (capped at 100%).
 *   Many universities publish their own conversion certificate; official transcripts always win.
 * - Percentage -> 4.0 US GPA (piecewise indicative mapping aligned with common graduate benchmarks):
 *     >= 85%: 3.8 – 4.0
 *     75–84%: 3.4 – 3.8
 *     65–74%: 3.0 – 3.4
 *     55–64%: 2.5 – 3.0
 *     40–54%: 2.0 – 2.5
 *     < 40%:  0.0 – 2.0
 */
export function convertGpa(value: number, scale: GpaScale): GpaConversionResult {
  if (!Number.isFinite(value)) {
    throw new Error("Grade value must be a finite number");
  }

  let percentage: number;
  let cgpa10: number;
  let gpa4: number;

  if (scale === "GPA_4") {
    gpa4 = round2(clamp(value, 0, 4));
    // Inverse mapping from piecewise 4.0 scale to indicative percentage
    if (gpa4 >= 3.8) {
      percentage = 85 + ((gpa4 - 3.8) / 0.2) * 15;
    } else if (gpa4 >= 3.4) {
      percentage = 75 + ((gpa4 - 3.4) / 0.4) * 10;
    } else if (gpa4 >= 3.0) {
      percentage = 65 + ((gpa4 - 3.0) / 0.4) * 10;
    } else if (gpa4 >= 2.5) {
      percentage = 55 + ((gpa4 - 2.5) / 0.5) * 10;
    } else if (gpa4 >= 2.0) {
      percentage = 40 + ((gpa4 - 2.0) / 0.5) * 15;
    } else {
      percentage = (gpa4 / 2.0) * 40;
    }
    percentage = round2(clamp(percentage, 0, 100));
    cgpa10 = round2(clamp(percentage / 9.5, 0, 10));
  } else if (scale === "CGPA_10") {
    cgpa10 = round2(clamp(value, 0, 10));
    percentage = round2(clamp(cgpa10 * 9.5, 0, 100));
    gpa4 = percentageToGpa4(percentage);
  } else {
    percentage = round2(clamp(value, 0, 100));
    cgpa10 = round2(clamp(percentage / 9.5, 0, 10));
    gpa4 = percentageToGpa4(percentage);
  }

  return {
    inputValue: value,
    inputScale: scale,
    gpa4,
    cgpa10,
    percentage,
    note: "Indicative conversion using CGPA × 9.5 and a standard piecewise 4.0 scale. Universities and credential evaluators (e.g. WES) use institution-specific grading tables.",
  };
}

export function percentageToGpa4(percentage: number): number {
  const pct = clamp(percentage, 0, 100);
  let gpa: number;
  if (pct >= 85) {
    gpa = 3.8 + ((pct - 85) / 15) * 0.2;
  } else if (pct >= 75) {
    gpa = 3.4 + ((pct - 75) / 10) * 0.4;
  } else if (pct >= 65) {
    gpa = 3.0 + ((pct - 65) / 10) * 0.4;
  } else if (pct >= 55) {
    gpa = 2.5 + ((pct - 55) / 10) * 0.5;
  } else if (pct >= 40) {
    gpa = 2.0 + ((pct - 40) / 15) * 0.5;
  } else {
    gpa = (pct / 40) * 2.0;
  }
  return round2(clamp(gpa, 0, 4));
}
