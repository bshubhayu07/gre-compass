import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";
import {
  GLOSSARY_ITEMS,
  GRE_ACCOMMODATIONS_INFO,
  GRE_FAQ,
  GRE_FORMAT_COMPARISON,
  GRE_GENERAL_OVERVIEW,
  GRE_IN_5_MINUTES,
  GRE_REGISTRATION_STEPS,
  GRE_RULES_SUMMARY,
  GRE_SECTIONS,
} from "@/data/gre-guide";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { FaqAccordion } from "@/components/FaqAccordion";
import { GlossarySearch } from "@/components/GlossarySearch";
import { Tooltip } from "@/components/Tooltip";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/gre-guide",
  title: "GRE General Test Guide",
  description:
    "Plain-language guide to the GRE General Test: 5-minute overview, sections, scoring, India fees, Test Center vs At-Home, registration steps, retake rules, accommodations, FAQ, and glossary.",
});

export default function GreGuidePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mint-tint)] px-3 py-1 text-xs font-semibold text-[var(--mint-ink)]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Official Short Format • {GRE_GENERAL_OVERVIEW.totalDuration}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          GRE General Test Guide
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[var(--ink-muted)]">
          Everything a first-time student from India needs to know about the GRE General
          Test — explained in plain English without test-prep jargon.
        </p>
        <VerifiedBadge
          lastVerifiedAt={GRE_GENERAL_OVERVIEW.lastVerifiedAt}
          sourceUrl={GRE_GENERAL_OVERVIEW.sourceUrl}
          sourceLabel="Official ETS GRE page"
        />
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/study-plan"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--on-primary)] hover:opacity-90"
          >
            Generate my study plan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/subjects"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-warm)]"
          >
            Check Subject Tests &amp; GRE policies
          </Link>
        </div>
      </div>

      {/* GRE in 5 minutes */}
      <section aria-labelledby="five-min-heading" className="space-y-4">
        <h2 id="five-min-heading" className="text-2xl font-bold text-[var(--ink)]">
          GRE in 5 minutes
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GRE_IN_5_MINUTES.map((item) => (
            <div key={item.step} className="surface-card p-5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-bold text-[var(--on-primary)]">
                {item.step}
              </span>
              <h3 className="mt-3 text-base font-bold text-[var(--ink)]">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sections & Scoring */}
      <section aria-labelledby="sections-heading" className="space-y-4">
        <div>
          <h2 id="sections-heading" className="text-2xl font-bold text-[var(--ink)]">
            Test sections, timing &amp; scoring scales
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Combined score:{" "}
            <strong className="text-[var(--ink)]">
              {GRE_GENERAL_OVERVIEW.totalScoreRange}
            </strong>
            . Verbal and Quant are{" "}
            <Tooltip
              term="section-level adaptive"
              definition="Your accuracy in Section 1 determines whether Section 2 is easier, medium, or harder — which strongly shapes your final score ceiling."
            />
            . There is no negative marking.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {GRE_SECTIONS.map((sec) => (
            <article key={sec.id} className="surface-card flex flex-col p-6">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-[var(--ink)]">{sec.name}</h3>
                <span className="shrink-0 rounded-full bg-[var(--mint-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--mint-ink)]">
                  {sec.durationMinutes} min
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--surface-warm)] p-3 text-xs">
                <div>
                  <dt className="text-[var(--ink-muted)]">Score scale</dt>
                  <dd className="font-bold text-[var(--ink)]">{sec.scoreScale}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Increment</dt>
                  <dd className="font-bold text-[var(--ink)]">{sec.increment}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Sections</dt>
                  <dd className="font-bold text-[var(--ink)]">
                    {sec.sections} • {sec.order}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Questions</dt>
                  <dd className="font-bold text-[var(--ink)]">{sec.questions}</dd>
                </div>
              </dl>

              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                {sec.plainSummary}
              </p>

              <h4 className="mt-4 text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                Question types
              </h4>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[var(--ink-muted)]">
                {sec.questionTypes.map((qt) => (
                  <li key={qt}>{qt}</li>
                ))}
              </ul>

              <p className="mt-auto pt-4 text-xs leading-relaxed text-[var(--mint-ink)]">
                <strong>Tip:</strong> {sec.tipForBeginners}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Center vs At-Home */}
      <section aria-labelledby="format-heading" className="space-y-4">
        <h2 id="format-heading" className="text-2xl font-bold text-[var(--ink)]">
          Test Center vs GRE at Home
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-warm)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Factor
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Test Center (Prometric)
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  GRE General Test at Home
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {GRE_FORMAT_COMPARISON.map((row) => (
                <tr key={row.aspect}>
                  <td className="px-4 py-3 font-semibold text-[var(--ink)]">
                    {row.aspect}
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-muted)]">{row.center}</td>
                  <td className="px-4 py-3 text-[var(--ink-muted)]">{row.home}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Fees & Key Rules */}
      <section
        aria-labelledby="fees-heading"
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <div className="surface-card space-y-4 p-6">
          <h2 id="fees-heading" className="text-xl font-bold text-[var(--ink)]">
            Official GRE fees (India)
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            {GRE_GENERAL_OVERVIEW.feeIndiaApproxNote}
          </p>
          <dl className="divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--ink-muted)]">General Test registration</dt>
              <dd className="font-bold text-[var(--ink)]">
                US ${GRE_GENERAL_OVERVIEW.feeUsd}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--ink-muted)]">
                Free score reports (on test day)
              </dt>
              <dd className="font-bold text-[var(--ink)]">
                Up to {GRE_GENERAL_OVERVIEW.freeScoreReports}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--ink-muted)]">Additional Score Report (ASR)</dt>
              <dd className="font-bold text-[var(--ink)]">
                US ${GRE_GENERAL_OVERVIEW.additionalScoreReportUsd} / school
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--ink-muted)]">
                Rescheduling / Test center change
              </dt>
              <dd className="font-bold text-[var(--ink)]">
                US ${GRE_GENERAL_OVERVIEW.rescheduleFeeUsd}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--ink-muted)]">Score reinstatement</dt>
              <dd className="font-bold text-[var(--ink)]">
                US ${GRE_GENERAL_OVERVIEW.scoreReinstatementUsd}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--ink-muted)]">AWA score review</dt>
              <dd className="font-bold text-[var(--ink)]">
                US ${GRE_GENERAL_OVERVIEW.awaScoreReviewUsd}
              </dd>
            </div>
          </dl>
          <VerifiedBadge
            lastVerifiedAt={GRE_GENERAL_OVERVIEW.lastVerifiedAt}
            sourceUrl={GRE_GENERAL_OVERVIEW.feesSourceUrl}
            sourceLabel="ETS official fees"
          />
        </div>

        <div className="surface-card space-y-4 p-6">
          <h2 className="text-xl font-bold text-[var(--ink)]">
            Validity, retakes &amp; ScoreSelect®
          </h2>
          <dl className="divide-y divide-[var(--border)] text-sm">
            {GRE_RULES_SUMMARY.map((rule) => (
              <div
                key={rule.label}
                className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row"
              >
                <dt className="text-[var(--ink-muted)]">{rule.label}</dt>
                <dd className="font-semibold text-[var(--ink)] sm:text-right">
                  {rule.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="rounded-xl bg-[var(--mint-tint)] p-3 text-xs leading-relaxed text-[var(--mint-ink)]">
            <strong>ScoreSelect®:</strong> On test day choose <em>Most Recent</em> or{" "}
            <em>All</em>. After test day, order any single attempt (<em>Any</em>) from the
            last 5 years — schools never see how many times you tested.
          </p>
        </div>
      </section>

      {/* Registration Steps */}
      <section aria-labelledby="reg-heading" className="space-y-4">
        <h2 id="reg-heading" className="text-2xl font-bold text-[var(--ink)]">
          Step-by-step registration (India)
        </h2>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GRE_REGISTRATION_STEPS.map((step, i) => (
            <li key={step.title} className="surface-card p-5">
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--mint-ink)]">
                Step {i + 1}
              </span>
              <h3 className="mt-1.5 font-bold text-[var(--ink)]">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Accommodations */}
      <section className="surface-card space-y-3 p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[var(--mint-ink)]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[var(--ink)]">Testing accommodations</h2>
        </div>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
          {GRE_ACCOMMODATIONS_INFO.summary}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
          {GRE_ACCOMMODATIONS_INFO.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <a
          href={GRE_ACCOMMODATIONS_INFO.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex text-sm font-semibold text-[var(--mint-ink)] underline underline-offset-2"
        >
          Read official ETS accommodations guide
        </a>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="space-y-4">
        <h2 id="faq-heading" className="text-2xl font-bold text-[var(--ink)]">
          Common beginner questions
        </h2>
        <FaqAccordion items={GRE_FAQ} />
      </section>

      {/* Glossary */}
      <section aria-labelledby="glossary-heading" className="space-y-4">
        <h2 id="glossary-heading" className="text-2xl font-bold text-[var(--ink)]">
          Plain-language glossary
        </h2>
        <GlossarySearch items={GLOSSARY_ITEMS} />
      </section>

      <DisclaimerBanner />
    </div>
  );
}
