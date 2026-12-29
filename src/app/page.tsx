import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import {
  ArrowUpRight,
  CalendarCheck2,
  Compass,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getSiteStats } from "@/lib/queries";
import { formatReadableDate } from "@/lib/format";
import { GRE_FAQ, GRE_GENERAL_OVERVIEW } from "@/data/gre-guide";
import { FaqAccordion } from "@/components/FaqAccordion";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import {
  AnimatedCounter,
  DeskLiftCard,
  HeroReveal,
} from "@/components/ui/DeskPrimitives";
import { PillarBadge } from "@/components/ui/PillarBadge";
import {
  HeroDeskIllustration,
  LearnDoodle,
  LoanDoodle,
  UniDoodle,
} from "@/components/ui/DeskIllustrations";

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  path: "/",
  description:
    "A free, privacy-first guide built primarily for students from India: understand the GRE, build a study plan, explore 42 universities across 6 countries, and calculate education loan EMIs.",
});

export default async function HomePage() {
  const stats = await getSiteStats();

  return (
    <div className="overflow-x-clip">
      {/* Warm Asymmetric Hero */}
      <section
        className="desk-paper-dots border-b py-12 sm:py-16 lg:py-20"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <HeroReveal className="space-y-6 lg:col-span-7">
            <PillarBadge tone="iris">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Free, zero login, scores stay on your device
            </PillarBadge>

            <h1
              style={{ color: "var(--ink)" }}
              className="max-w-[16ch] font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-[3.7rem]"
            >
              A calm, honest guide to the GRE and studying abroad.
            </h1>

            <p
              style={{ color: "var(--ink-muted)" }}
              className="max-w-[54ch] text-base leading-relaxed sm:text-lg"
            >
              Made for students from India starting from scratch. Understand the exam in
              five minutes, shortlist real universities with verified policies, and plan
              realistic education loans without sign-ups or guesswork.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/recommender"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--on-primary)",
                  boxShadow: "var(--shadow-soft)",
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:scale-[1.02] hover:opacity-90 active:scale-[0.97]"
              >
                Find my universities
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/gre-guide"
                style={{
                  backgroundColor: "var(--surface)",
                  color: "var(--ink)",
                  borderColor: "var(--border-strong)",
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-5 py-3 text-sm font-bold transition hover:scale-[1.02] active:scale-[0.97]"
              >
                Read the 5-minute GRE guide
              </Link>
            </div>
          </HeroReveal>

          <HeroReveal delay={0.12} className="lg:col-span-5">
            <HeroDeskIllustration className="mx-auto max-w-[460px]" />
          </HeroReveal>
        </div>
      </section>

      {/* 3 Primary Starting Points — Asymmetric Color-Block Bento */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              style={{ color: "var(--ink)" }}
              className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
            >
              Pick where you want to begin
            </h2>
            <p
              style={{ color: "var(--ink-muted)" }}
              className="mt-1 text-sm sm:text-base"
            >
              Three color-coded paths — jump into whichever question is on your mind
              first.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Featured Tall Card: Find my universities (Cerulean Sky) */}
          <DeskLiftCard className="lg:col-span-6">
            <Link
              href="/recommender"
              style={{
                backgroundColor: "var(--sky-block)",
                borderColor: "var(--sky-border)",
                boxShadow: "var(--shadow-soft)",
              }}
              className="group flex h-full flex-col justify-between rounded-[28px] border-[1.5px] p-7 sm:p-8"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <PillarBadge tone="sky">Universities</PillarBadge>
                  <UniDoodle className="h-14 w-20 shrink-0 transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105" />
                </div>
                <h3
                  style={{ color: "var(--ink)" }}
                  className="font-display text-2xl font-extrabold sm:text-[1.75rem]"
                >
                  Find universities that fit your profile
                </h3>
                <p
                  style={{ color: "var(--sky-ink)" }}
                  className="max-w-[44ch] text-sm leading-relaxed sm:text-base"
                >
                  Convert your percentage or 10-point CGPA to a 4.0 scale, filter across
                  six countries, and immediately spot GRE-optional and test-blind
                  programs.
                </p>

                {/* Real category preview pills */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <PillarBadge tone="coral">Ambitious</PillarBadge>
                  <PillarBadge tone="sky">Target</PillarBadge>
                  <PillarBadge tone="mint">Safe</PillarBadge>
                </div>
              </div>

              <span
                style={{ color: "var(--sky-ink)" }}
                className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold underline decoration-current/40 underline-offset-4 group-hover:decoration-current"
              >
                Launch guided wizard
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </DeskLiftCard>

          {/* Right Stacked Pair: Learn (Mint) + Loans (Marigold) */}
          <div className="grid grid-cols-1 gap-5 lg:col-span-6">
            <DeskLiftCard>
              <Link
                href="/gre-guide"
                style={{
                  backgroundColor: "var(--mint-block)",
                  borderColor: "var(--mint-border)",
                  boxShadow: "var(--shadow-soft)",
                }}
                className="group flex h-full flex-col justify-between rounded-[28px] border-[1.5px] p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <PillarBadge tone="mint">Learn the GRE</PillarBadge>
                    <h3
                      style={{ color: "var(--ink)" }}
                      className="font-display text-xl font-extrabold sm:text-2xl"
                    >
                      Understand the exam without jargon
                    </h3>
                    <p
                      style={{ color: "var(--mint-ink)" }}
                      className="max-w-[42ch] text-sm leading-relaxed"
                    >
                      Format (1h 58m), scoring, India fees (${GRE_GENERAL_OVERVIEW.feeUsd}
                      ), active Subject Tests, and a 4/8/12-week study plan.
                    </p>
                  </div>
                  <LearnDoodle className="hidden h-14 w-20 shrink-0 transition-transform duration-300 group-hover:-rotate-3 sm:block" />
                </div>

                <span
                  style={{ color: "var(--mint-ink)" }}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold underline decoration-current/40 underline-offset-4 group-hover:decoration-current"
                >
                  Open the GRE guide
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </DeskLiftCard>

            <DeskLiftCard>
              <Link
                href="/loans"
                style={{
                  backgroundColor: "var(--marigold-block)",
                  borderColor: "var(--marigold-border)",
                  boxShadow: "var(--shadow-soft)",
                }}
                className="group flex h-full flex-col justify-between rounded-[28px] border-[1.5px] p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <PillarBadge tone="marigold">Loans &amp; funding</PillarBadge>
                    <h3
                      style={{ color: "var(--ink)" }}
                      className="font-display text-xl font-extrabold sm:text-2xl"
                    >
                      Plan realistic EMIs and study costs
                    </h3>
                    <p
                      style={{ color: "var(--marigold-ink)" }}
                      className="max-w-[42ch] text-sm leading-relaxed"
                    >
                      Compare public-sector banks, NBFCs, and international no-collateral
                      lenders, then estimate moratorium interest and INR totals.
                    </p>
                  </div>
                  <LoanDoodle className="hidden h-14 w-20 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:block" />
                </div>

                <span
                  style={{ color: "var(--marigold-ink)" }}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold underline decoration-current/40 underline-offset-4 group-hover:decoration-current"
                >
                  Open loan calculator
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </DeskLiftCard>
          </div>
        </div>
      </section>

      {/* Live Verified Stats Band */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="surface-bento grid grid-cols-2 gap-6 p-6 sm:grid-cols-4 sm:p-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: "var(--sky-solid)" }}
                aria-hidden="true"
              />
              <p
                style={{ color: "var(--ink)" }}
                className="font-display text-3xl font-extrabold"
              >
                <AnimatedCounter value={stats.universities} />
              </p>
            </div>
            <p
              style={{ color: "var(--ink-muted)" }}
              className="text-xs font-medium sm:text-sm"
            >
              Verified universities across 6 countries
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: "var(--mint-solid)" }}
                aria-hidden="true"
              />
              <p
                style={{ color: "var(--ink)" }}
                className="font-display text-3xl font-extrabold"
              >
                <AnimatedCounter value={stats.programs} />
              </p>
            </div>
            <p
              style={{ color: "var(--ink-muted)" }}
              className="text-xs font-medium sm:text-sm"
            >
              Graduate programs across 9 fields
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: "var(--marigold-solid)" }}
                aria-hidden="true"
              />
              <p
                style={{ color: "var(--ink)" }}
                className="font-display text-3xl font-extrabold"
              >
                <AnimatedCounter value={stats.loanProviders} />
              </p>
            </div>
            <p
              style={{ color: "var(--ink-muted)" }}
              className="text-xs font-medium sm:text-sm"
            >
              Education loan options tracked
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: "var(--iris-solid)" }}
                aria-hidden="true"
              />
              <p
                style={{ color: "var(--ink)" }}
                className="font-display text-xl font-extrabold sm:text-2xl"
              >
                {formatReadableDate(stats.latestVerifiedAt)}
              </p>
            </div>
            <p
              style={{ color: "var(--ink-muted)" }}
              className="text-xs font-medium sm:text-sm"
            >
              Latest dataset verification
            </p>
          </div>
        </div>
      </section>

      {/* Earned 4-Step Sequence */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            style={{ color: "var(--ink)" }}
            className="font-display text-2xl font-extrabold sm:text-3xl"
          >
            From first question to visa interview
          </h2>
          <p style={{ color: "var(--ink-muted)" }} className="mt-2 text-sm sm:text-base">
            Every step saves locally in your browser so you can come back whenever you are
            ready.
          </p>
        </div>

        <ol className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              n: "1",
              title: "Check if you need the GRE",
              desc: "Read the 5-minute summary and inspect active Subject Tests and department policies.",
              href: "/subjects",
              bg: "var(--mint-tint)",
              ink: "var(--mint-ink)",
            },
            {
              n: "2",
              title: "Build a steady study plan",
              desc: "Generate a 4, 8, or 12-week schedule matched to your test date and export .ics reminders.",
              href: "/study-plan",
              bg: "var(--sky-tint)",
              ink: "var(--sky-ink)",
            },
            {
              n: "3",
              title: "Shortlist and compare",
              desc: "Group schools into Ambitious, Target, and Safe, then compare up to four side by side.",
              href: "/compare",
              bg: "var(--coral-tint)",
              ink: "var(--coral-ink)",
            },
            {
              n: "4",
              title: "Fund and track milestones",
              desc: "Compare loans, browse scholarships, and check off every task through your visa.",
              href: "/roadmap",
              bg: "var(--marigold-tint)",
              ink: "var(--marigold-ink)",
            },
          ].map((item) => (
            <li key={item.n}>
              <DeskLiftCard className="h-full">
                <Link
                  href={item.href}
                  className="surface-card flex h-full flex-col gap-3 p-5"
                >
                  <span
                    style={{ backgroundColor: item.bg, color: item.ink }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full font-display text-sm font-extrabold"
                  >
                    {item.n}
                  </span>
                  <h3
                    style={{ color: "var(--ink)" }}
                    className="font-display text-lg font-bold"
                  >
                    {item.title}
                  </h3>
                  <p
                    style={{ color: "var(--ink-muted)" }}
                    className="text-sm leading-relaxed"
                  >
                    {item.desc}
                  </p>
                </Link>
              </DeskLiftCard>
            </li>
          ))}
        </ol>
      </section>

      {/* Asymmetric Trust & Feature Bento */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="surface-bento flex flex-col justify-between p-7 lg:col-span-7">
            <div className="space-y-3">
              <span
                style={{
                  backgroundColor: "var(--mint-tint)",
                  color: "var(--mint-ink)",
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3
                style={{ color: "var(--ink)" }}
                className="font-display text-2xl font-bold"
              >
                Transparent rules, never made-up numbers
              </h3>
              <p
                style={{ color: "var(--ink-muted)" }}
                className="max-w-[58ch] text-sm leading-relaxed sm:text-base"
              >
                Every university, program, and loan option displays its official source
                link and last-verified date. When a school does not publish an admitted
                GRE range or acceptance rate, we write{" "}
                <strong style={{ color: "var(--ink)" }}>
                  &ldquo;Not available&rdquo;
                </strong>{" "}
                instead of guessing.
              </p>
            </div>
            <Link
              href="/how-it-works"
              style={{ color: "var(--mint-ink)" }}
              className="mt-6 inline-flex w-fit text-sm font-bold underline underline-offset-4"
            >
              See how recommendations work
            </Link>
          </div>

          <div
            style={{
              backgroundColor: "var(--iris-tint)",
              borderColor: "var(--iris-border)",
              boxShadow: "var(--shadow-soft)",
            }}
            className="flex flex-col justify-between rounded-[28px] border-[1.5px] p-7 lg:col-span-5"
          >
            <div className="space-y-3">
              <span
                style={{
                  backgroundColor: "var(--surface)",
                  color: "var(--iris-ink)",
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
              >
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3
                style={{ color: "var(--ink)" }}
                className="font-display text-2xl font-bold"
              >
                Private by design
              </h3>
              <p style={{ color: "var(--iris-ink)" }} className="text-sm leading-relaxed">
                Your GRE scores, GPA, shortlist, and loan figures are never saved in our
                database or written to server logs. Share links keep inputs in your
                browser&apos;s URL fragment.
              </p>
            </div>
            <Link
              href="/privacy"
              style={{ color: "var(--iris-ink)" }}
              className="mt-6 inline-flex w-fit text-sm font-bold underline underline-offset-4"
            >
              Read the plain-language privacy page
            </Link>
          </div>

          <div
            style={{
              backgroundColor: "var(--surface-warm)",
              borderColor: "var(--border)",
            }}
            className="flex flex-col items-start justify-between gap-4 rounded-[28px] border-[1.5px] p-7 sm:flex-row sm:items-center lg:col-span-12"
          >
            <div className="flex items-start gap-4">
              <span
                style={{
                  backgroundColor: "var(--marigold-tint)",
                  color: "var(--marigold-ink)",
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              >
                <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  style={{ color: "var(--ink)" }}
                  className="font-display text-xl font-bold"
                >
                  Stay organized with the 12-month checklist
                </h3>
                <p style={{ color: "var(--ink-muted)" }} className="mt-1 text-sm">
                  Track passport checks, GRE dates, SOP drafts, loan sanctions, and visa
                  prep with downloadable Markdown and calendar reminders.
                </p>
              </div>
            </div>
            <Link
              href="/roadmap"
              style={{
                backgroundColor: "var(--surface)",
                color: "var(--ink)",
                borderColor: "var(--border-strong)",
              }}
              className="inline-flex shrink-0 items-center rounded-full border-[1.5px] px-5 py-2.5 text-sm font-bold transition hover:scale-[1.02]"
            >
              Open roadmap
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <h2
          style={{ color: "var(--ink)" }}
          className="font-display text-2xl font-extrabold sm:text-3xl"
        >
          Common beginner questions
        </h2>
        <div className="mt-6">
          <FaqAccordion items={GRE_FAQ.slice(0, 5)} />
        </div>
        <div className="mt-6">
          <DisclaimerBanner />
        </div>
      </section>

      {/* Warm Espresso-Ink Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-2 sm:px-6 lg:px-8">
        <div
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--on-primary)",
            boxShadow: "var(--shadow-hover)",
          }}
          className="relative overflow-hidden rounded-[32px] px-7 py-10 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-12"
        >
          <div className="relative z-10 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-semibold opacity-80">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Start here
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Check if your target programs even require the GRE.
            </h2>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap gap-3 sm:mt-0">
            <Link
              href="/subjects"
              style={{
                backgroundColor: "#F6C95E",
                color: "#1F1D1A",
                borderColor: "rgba(31, 29, 26, 0.14)",
              }}
              className="rounded-full border-[1.5px] px-5 py-3 text-sm font-bold transition hover:scale-[1.03] active:scale-[0.97]"
            >
              Explore subjects
            </Link>
            <Link
              href="/recommender"
              style={{
                borderColor: "color-mix(in srgb, var(--on-primary) 35%, transparent)",
                color: "var(--on-primary)",
              }}
              className="rounded-full border-[1.5px] px-5 py-3 text-sm font-bold transition hover:scale-[1.03] active:scale-[0.97]"
            >
              Find my universities
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
