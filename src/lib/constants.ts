/**
 * Zero-dependency domain constants shared safely across Server Components,
 * API routes, and Client Components without pulling Zod into browser bundles.
 */
export const COUNTRIES = [
  "USA",
  "Canada",
  "UK",
  "Germany",
  "Australia",
  "Ireland",
] as const;

export const FIELDS_OF_STUDY = [
  "Computer Science",
  "Data Science",
  "AI & Machine Learning",
  "Electrical & Computer Engineering",
  "Mechanical Engineering",
  "Business Analytics",
  "Biotechnology",
  "Public Health",
  "Economics",
] as const;

export const GRE_POLICIES = [
  "REQUIRED",
  "STRONGLY_RECOMMENDED",
  "OPTIONAL",
  "NOT_ACCEPTED",
] as const;

export const TIERS = ["SELECTIVE", "STRONG", "ACCESSIBLE"] as const;

export const LENDER_CATEGORIES = [
  "PUBLIC_INDIA",
  "PRIVATE_INDIA",
  "INTERNATIONAL",
] as const;

export type Country = (typeof COUNTRIES)[number];
export type FieldOfStudy = (typeof FIELDS_OF_STUDY)[number];
export type GrePolicy = (typeof GRE_POLICIES)[number];
export type Tier = (typeof TIERS)[number];
export type LenderCategory = (typeof LENDER_CATEGORIES)[number];

export interface RecommendRequestInput {
  notTakingGre: boolean;
  greVerbal?: number | null;
  greQuant?: number | null;
  greAwa?: number | null;
  gpaScale: "PERCENTAGE" | "CGPA_10" | "GPA_4";
  gpaValue: number;
  field: string;
  countries: Country[];
  budgetMaxUsdPerYear?: number | null;
  intake: "FALL" | "SPRING" | "EITHER";
  workExperienceYears: number;
  researchPapers: number;
  englishTest: "NONE" | "IELTS" | "TOEFL";
  englishScore?: number | null;
}
