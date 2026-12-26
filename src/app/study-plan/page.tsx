import type { Metadata } from "next";
import { StudyPlanClient } from "@/components/StudyPlanClient";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/study-plan",
  title: "GRE Study-Plan Generator (4, 8 & 12 Weeks)",
  description:
    "Create a personalized 4, 8, or 12-week GRE study plan based on your target score, diagnostic baseline, test date, and daily hours. Saved locally in your browser.",
});

export default function StudyPlanPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          GRE Study-Plan Generator
        </h1>
        <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
          Pick 4, 8, or 12 weeks based on your test date and daily availability. Your plan
          saves privately in your browser — export it to your calendar (.ics) or download
          as text anytime.
        </p>
      </div>

      <StudyPlanClient />

      <DisclaimerBanner text="Study plans are general preparation templates. Always practice primarily with official ETS materials (POWERPREP & Official Guide) and adjust pacing to your mock scores." />
    </div>
  );
}
