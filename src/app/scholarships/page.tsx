import type { Metadata } from "next";
import Link from "next/link";
import { Award, ExternalLink } from "lucide-react";
import { SCHOLARSHIP_CATEGORIES, SCHOLARSHIP_TIPS } from "@/data/scholarships";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/scholarships",
  title: "Scholarships & Assistantships Overview",
  description:
    "General guidance on merit scholarships, RA/TA/GA assistantships, major country fellowships, and Indian educational trusts for graduate study abroad.",
});

export default function ScholarshipsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-900 dark:bg-teal-950/80 dark:text-teal-300">
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          General guidance
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Scholarships &amp; Assistantships
        </h1>
        <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
          Even a partial tuition waiver or semester-long assistantship can meaningfully
          reduce the education loan you need to borrow. Here are the main funding paths
          and how to find them early.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SCHOLARSHIP_CATEGORIES.map((cat) => (
          <article key={cat.id} className="surface-card flex flex-col gap-3 p-6">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {cat.title}
              </h2>
              <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {cat.type}
              </span>
            </div>
            <p className="rounded-xl bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900 dark:bg-teal-950/60 dark:text-teal-200">
              Typical coverage: {cat.typicalCoverage}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <strong>Who qualifies:</strong> {cat.whoQualifies}
            </p>
            <div>
              <strong className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Examples
              </strong>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-slate-600 dark:text-slate-300">
                {cat.examples.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <strong>How to find:</strong> {cat.howToFind}
            </p>
            <a
              href={cat.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-semibold text-teal-700 underline underline-offset-2 dark:text-teal-400"
            >
              Reference portal
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Practical tips &amp; scam avoidance
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
          {SCHOLARSHIP_TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <div className="pt-2">
          <Link
            href="/loans"
            className="text-sm font-semibold text-teal-700 underline underline-offset-2 dark:text-teal-400"
          >
            Back to education loans &amp; EMI calculator
          </Link>
        </div>
      </section>

      <DisclaimerBanner text="General guidance only — not financial advice. Deadlines, eligibility rules, and award amounts change annually; always verify directly with each university or fellowship." />
    </div>
  );
}
