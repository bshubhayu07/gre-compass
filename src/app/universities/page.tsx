import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProgramCandidates } from "@/lib/queries";
import { ProgramExplorerClient } from "@/components/ProgramExplorerClient";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  path: "/universities",
  title: "University & Program Directory",
  description:
    "Browse verified graduate programs across USA, Canada, UK, Germany, Australia, and Ireland with GRE policies, indicative tuition, and official links.",
});

export default async function UniversitiesPage() {
  const programs = await getProgramCandidates();
  const uniqueUnis = new Set(programs.map((p) => p.university.slug)).size;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            University &amp; Program Directory
          </h1>
          <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
            Explore {uniqueUnis} universities and {programs.length} graduate programs
            across 6 countries and 9 fields. Save programs to compare up to 4 side by
            side.
          </p>
        </div>
        <Link
          href="/recommender"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
        >
          Use Guided Recommender
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ProgramExplorerClient programs={programs} />

      <DisclaimerBanner />
    </div>
  );
}
