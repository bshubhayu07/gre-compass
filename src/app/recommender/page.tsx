import type { Metadata } from "next";
import Link from "next/link";
import { RecommenderClient } from "@/components/RecommenderClient";
import { getProgramCandidates } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/recommender",
  title: "University Recommender Wizard",
  description:
    "Step-by-step university recommender with GPA/CGPA/percentage converter, transparent Ambitious/Target/Safe grouping, GRE-optional flags, and privacy-first shareable links.",
});

export default async function RecommenderPage() {
  const staticPrograms =
    process.env.STATIC_EXPORT === "1" ? await getProgramCandidates() : undefined;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-2 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          University Recommender
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          Answer 5 quick questions to see transparent{" "}
          <strong>Ambitious, Target, and Safe</strong> guidance — zero login required.{" "}
          <Link
            href="/how-it-works"
            className="font-semibold text-teal-700 underline underline-offset-2 dark:text-teal-400"
          >
            How recommendations work
          </Link>
        </p>
      </div>

      <RecommenderClient staticPrograms={staticPrograms} />
    </div>
  );
}
