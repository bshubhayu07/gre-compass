import { z } from "zod";
import { isSafeHttpsUrl } from "@/lib/security";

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

export const recommendRequestSchema = z
  .object({
    notTakingGre: z.boolean().default(false),
    greVerbal: z.number().int().min(130).max(170).nullable().optional(),
    greQuant: z.number().int().min(130).max(170).nullable().optional(),
    greAwa: z.number().min(0).max(6).nullable().optional(),
    gpaScale: z.enum(["PERCENTAGE", "CGPA_10", "GPA_4"]),
    gpaValue: z.number().min(0).max(100),
    field: z.string().min(2).max(100),
    countries: z.array(z.enum(COUNTRIES)).min(1).max(6),
    budgetMaxUsdPerYear: z.number().min(0).max(150_000).nullable().optional(),
    intake: z.enum(["FALL", "SPRING", "EITHER"]).default("FALL"),
    workExperienceYears: z.number().min(0).max(20).optional().default(0),
    researchPapers: z.number().int().min(0).max(20).optional().default(0),
    englishTest: z.enum(["NONE", "IELTS", "TOEFL"]).optional().default("NONE"),
    englishScore: z.number().min(0).max(120).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.gpaScale === "GPA_4" && val.gpaValue > 4) {
      ctx.addIssue({
        code: "custom",
        path: ["gpaValue"],
        message: "On the 4.0 scale, GPA must be between 0 and 4.0.",
      });
    }
    if (val.gpaScale === "CGPA_10" && val.gpaValue > 10) {
      ctx.addIssue({
        code: "custom",
        path: ["gpaValue"],
        message: "On the 10-point scale, CGPA must be between 0 and 10.",
      });
    }
    if (val.gpaScale === "PERCENTAGE" && val.gpaValue > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["gpaValue"],
        message: "Percentage must be between 0 and 100.",
      });
    }
    if (
      val.englishTest === "IELTS" &&
      val.englishScore !== undefined &&
      val.englishScore !== null
    ) {
      if (val.englishScore < 0 || val.englishScore > 9) {
        ctx.addIssue({
          code: "custom",
          path: ["englishScore"],
          message: "IELTS band must be between 0 and 9.",
        });
      }
    }
    if (
      val.englishTest === "TOEFL" &&
      val.englishScore !== undefined &&
      val.englishScore !== null
    ) {
      if (val.englishScore < 0 || val.englishScore > 120) {
        ctx.addIssue({
          code: "custom",
          path: ["englishScore"],
          message: "TOEFL iBT score must be between 0 and 120.",
        });
      }
    }
  });

export type RecommendRequestInput = z.infer<typeof recommendRequestSchema>;

export const safeHttpsUrlSchema = z
  .string()
  .min(8)
  .max(500)
  .refine((u) => isSafeHttpsUrl(u), {
    message: "Source URL must be a valid public https:// URL.",
  });

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format.");

export const seedUniversitySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(200),
  shortName: z.string().min(2).max(50),
  city: z.string().min(2).max(100),
  country: z.enum(COUNTRIES),
  tier: z.enum(TIERS),
  isPublic: z.boolean(),
  rankingSource: z.string().min(2).max(120),
  rankingDisplay: z.string().min(2).max(120),
  acceptanceRatePct: z.number().min(0.1).max(100).nullable(),
  internationalNote: z.string().max(500).nullable().optional(),
  websiteUrl: safeHttpsUrlSchema,
  sourceUrl: safeHttpsUrlSchema,
  lastVerifiedAt: isoDateSchema,
});

export const seedProgramSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  universitySlug: z.string().regex(/^[a-z0-9-]+$/),
  field: z.enum(FIELDS_OF_STUDY),
  degreeName: z.string().min(2).max(180),
  durationMonths: z.number().int().min(6).max(48),
  intakeFall: z.boolean(),
  intakeSpring: z.boolean(),
  grePolicy: z.enum(GRE_POLICIES),
  grePolicyNote: z.string().max(400).nullable().optional(),
  greQuantLow: z.number().int().min(130).max(170).nullable(),
  greQuantHigh: z.number().int().min(130).max(170).nullable(),
  greVerbalLow: z.number().int().min(130).max(170).nullable(),
  greVerbalHigh: z.number().int().min(130).max(170).nullable(),
  greAwaMin: z.number().min(0).max(6).nullable(),
  gpaMin4: z.number().min(0).max(4).nullable(),
  tuitionAmount: z.number().int().min(0).max(300_000).nullable(),
  tuitionCurrency: z.enum(["USD", "CAD", "GBP", "EUR", "AUD"]),
  tuitionPeriod: z.enum(["YEAR", "PROGRAM"]),
  tuitionUsdApprox: z.number().int().min(0).max(300_000).nullable(),
  livingCostUsdApprox: z.number().int().min(0).max(100_000).nullable(),
  ieltsMin: z.number().min(0).max(9).nullable(),
  toeflMin: z.number().int().min(0).max(120).nullable(),
  deadlineFall: z.string().max(120).nullable(),
  deadlineSpring: z.string().max(120).nullable(),
  requiredDocuments: z.array(z.string().min(2).max(120)).min(1),
  scoreDataNote: z.string().max(400).nullable().optional(),
  sourceUrl: safeHttpsUrlSchema,
  lastVerifiedAt: isoDateSchema,
});

export const seedLoanProviderSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(140),
  category: z.enum(LENDER_CATEGORIES),
  schemeName: z.string().min(2).max(180),
  currency: z.enum(["INR", "USD", "GBP", "CAD"]),
  interestRateMinPct: z.number().min(0).max(30),
  interestRateMaxPct: z.number().min(0).max(30).nullable(),
  rateType: z.enum(["FLOATING", "FIXED", "HYBRID"]),
  collateralRequired: z.enum(["SECURED_ONLY", "BOTH", "NO_COLLATERAL"]),
  maxUnsecuredNote: z.string().min(2).max(240),
  maxLoanNote: z.string().min(2).max(240),
  processingFeeNote: z.string().min(2).max(240),
  moratoriumNote: z.string().min(2).max(240),
  repaymentTermNote: z.string().min(2).max(240),
  cosignerRequired: z.enum(["YES", "NO", "DEPENDS"]),
  countriesCovered: z.string().min(2).max(200),
  eligibilitySummary: z.string().min(10).max(500),
  documents: z.array(z.string().min(2).max(160)).min(2),
  specialNotes: z.string().max(500).nullable().optional(),
  sourceUrl: safeHttpsUrlSchema,
  lastVerifiedAt: isoDateSchema,
});

export const seedSubjectTestSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(120),
  status: z.enum(["OFFERED", "DISCONTINUED"]),
  discontinuedAt: z.string().max(120).nullable().optional(),
  format: z.string().min(2).max(160),
  durationText: z.string().max(120).nullable().optional(),
  questionsText: z.string().max(120).nullable().optional(),
  scoreScale: z.string().min(2).max(120),
  feeUsd: z.number().int().min(0).max(1000).nullable(),
  testingWindows: z.string().max(300).nullable().optional(),
  topics: z.array(z.string().min(2).max(200)),
  notes: z.string().min(5).max(500),
  sourceUrl: safeHttpsUrlSchema,
  lastVerifiedAt: isoDateSchema,
});

export const revalidateRequestSchema = z.object({
  paths: z
    .array(z.string().regex(/^\/[a-z0-9/_-]*$/))
    .min(1)
    .max(20)
    .optional(),
});
