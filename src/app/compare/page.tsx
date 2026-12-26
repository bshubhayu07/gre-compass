import { Suspense } from "react";
import type { Metadata } from "next";
import { getProgramCandidates } from "@/lib/queries";
import { CompareClient } from "@/components/CompareClient";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  path: "/compare",
  title: "Side-by-Side University Comparison",
  description:
    "Compare 2 to 4 graduate programs side by side: tuition, ranking source, GRE policy, deadlines, required documents, and shareable links.",
});

export default async function ComparePage() {
  const programs = await getProgramCandidates();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Compare Universities Side by Side
        </h1>
        <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
          Pick 2 to 4 programs to compare tuition, GRE policy, score guidelines,
          deadlines, and required documents. Copy the URL anytime to share your shortlist.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="surface-card p-8 text-center text-sm text-slate-500">
            Loading comparison tool...
          </div>
        }
      >
        <CompareClient programs={programs} />
      </Suspense>

      <DisclaimerBanner />
    </div>
  );
}
