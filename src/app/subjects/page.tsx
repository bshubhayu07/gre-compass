import type { Metadata } from "next";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { getProgramCandidates, getSubjectTests } from "@/lib/queries";
import { formatReadableDate } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ProgramExplorerClient } from "@/components/ProgramExplorerClient";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  path: "/subjects",
  title: "GRE Subject Tests & Program Explorer",
  description:
    "Verified status of GRE Subject Tests currently offered vs discontinued (as of December 2026), plus an interactive explorer for graduate programs across 6 countries and 9 fields.",
});

export default async function SubjectsPage() {
  const [subjectRows, programs] = await Promise.all([
    getSubjectTests(),
    getProgramCandidates(),
  ]);

  const offered = subjectRows.filter((s) => s.status === "OFFERED");
  const discontinued = subjectRows.filter((s) => s.status === "DISCONTINUED");
  const asOfDate = subjectRows[0]?.lastVerifiedAt ?? "2026-12-24";

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <span className="inline-flex items-center rounded-full bg-[var(--mint-tint)] px-3 py-1 text-xs font-semibold text-[var(--mint-ink)]">
          ETS Subject Test status verified as of {formatReadableDate(asOfDate)}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          GRE Subject Tests &amp; Program Explorer
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[var(--ink-muted)]">
          Most Master&apos;s applicants only look at the GRE General Test — several
          Subject Tests have been discontinued. First check which Subject Tests still
          exist, then browse programs by field to see GRE requirements.
        </p>
      </div>

      {/* Offered Subject Tests */}
      <section aria-labelledby="offered-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-[var(--mint-solid)]" aria-hidden="true" />
          <h2 id="offered-heading" className="text-2xl font-bold text-[var(--ink)]">
            {`Currently offered Subject Tests (${offered.length})`}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {offered.map((s) => {
            const topics = s.topics;
            return (
              <article key={s.slug} className="surface-card flex flex-col gap-3 p-6">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-[var(--ink)]">{s.name}</h3>
                  <span className="shrink-0 rounded-full bg-[var(--mint-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--mint-ink)]">
                    Active
                  </span>
                </div>

                <dl className="space-y-1.5 rounded-xl bg-[var(--surface-warm)] p-3 text-xs">
                  <div>
                    <dt className="inline font-semibold text-[var(--ink-muted)]">
                      Format:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink-muted)]">{s.format}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[var(--ink-muted)]">
                      Duration:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink-muted)]">
                      {s.durationText ?? "Not available"}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[var(--ink-muted)]">
                      Questions:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink-muted)]">
                      {s.questionsText ?? "Not available"}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[var(--ink-muted)]">
                      Score scale:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink-muted)]">{s.scoreScale}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[var(--ink-muted)]">
                      Fee:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink-muted)]">
                      {s.feeUsd ? `US $${s.feeUsd} worldwide` : "Not available"}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[var(--ink-muted)]">
                      2026–2027 windows:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink-muted)]">
                      {s.testingWindows ?? "Check ETS"}
                    </dd>
                  </div>
                </dl>

                <ul className="list-disc space-y-1 pl-4 text-sm text-[var(--ink-muted)]">
                  {topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>

                <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                  {s.notes}
                </p>

                <div className="mt-auto pt-2">
                  <VerifiedBadge
                    lastVerifiedAt={s.lastVerifiedAt}
                    sourceUrl={s.sourceUrl}
                    sourceLabel="Official ETS overview"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Discontinued Subject Tests */}
      <section aria-labelledby="discontinued-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <AlertCircle
            className="h-5 w-5 text-[var(--marigold-solid)]"
            aria-hidden="true"
          />
          <h2 id="discontinued-heading" className="text-xl font-bold text-[var(--ink)]">
            {`Discontinued Subject Tests (${discontinued.length})`}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {discontinued.map((s) => (
            <div
              key={s.slug}
              className="rounded-xl border border-[var(--marigold-border)] bg-[var(--marigold-tint)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--ink)]">{s.name}</h3>
                <span className="rounded-full bg-[var(--marigold-block)] px-2 py-0.5 text-[11px] font-semibold text-[var(--marigold-ink)]">
                  Discontinued
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[var(--marigold-ink)]">
                {s.discontinuedAt} • {s.scoreScale}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                {s.notes}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Subject & Program Explorer */}
      <section aria-labelledby="explorer-heading" className="space-y-4">
        <div>
          <h2 id="explorer-heading" className="text-2xl font-bold text-[var(--ink)]">
            Browse graduate programs by field &amp; GRE policy
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Filter {programs.length} programs across 6 countries and 9 fields of study.
            Save up to 4 to compare side by side.
          </p>
        </div>
        <ProgramExplorerClient programs={programs} />
      </section>

      <DisclaimerBanner />
    </div>
  );
}
