import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getProgramBySlug, getProgramCandidates } from "@/lib/queries";
import { formatGrePolicyLabel, formatMoney, formatTierLabel } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ScoreRangeBar } from "@/components/Charts";
import { buildPageMetadata, getCanonicalUrl } from "@/lib/seo";

export const revalidate = 86400;

export async function generateStaticParams() {
  const programs = await getProgramCandidates();
  return programs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) return { title: "Program Not Found" };
  return buildPageMetadata({
    path: `/programs/${program.slug}`,
    title: `${program.degreeName} — ${program.university.name}`,
    description: `GRE policy, tuition estimate, GPA guidelines, deadlines, and official source for ${program.degreeName} at ${program.university.name}.`,
  });
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) notFound();

  const programUrl = getCanonicalUrl(`/programs/${program.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOccupationalProgram",
        name: `${program.degreeName} — ${program.university.name}`,
        educationalProgramMode: "Full-time",
        timeToComplete: `P${program.durationMonths}M`,
        url: programUrl,
        provider: {
          "@type": "CollegeOrUniversity",
          name: program.university.name,
          address: {
            "@type": "PostalAddress",
            addressLocality: program.university.city,
            addressCountry: program.university.country,
          },
        },
        ...(program.tuitionAmount !== null
          ? {
              offers: {
                "@type": "Offer",
                price: program.tuitionAmount,
                priceCurrency: program.tuitionCurrency,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: getCanonicalUrl("/") },
          {
            "@type": "ListItem",
            position: 2,
            name: "Universities",
            item: getCanonicalUrl("/universities"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${program.university.shortName} — ${program.degreeName}`,
            item: programUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Link
        href="/universities"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to directory
      </Link>

      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {program.university.country} • {program.university.city} •{" "}
          {formatTierLabel(program.university.tier)}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {program.university.name}
        </h1>
        <p className="text-xl font-semibold text-teal-700 dark:text-teal-400">
          {program.degreeName} ({program.field})
        </p>
        <VerifiedBadge
          lastVerifiedAt={program.lastVerifiedAt}
          sourceUrl={program.sourceUrl}
          sourceLabel="Official program admissions"
        />
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">GRE Policy</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {formatGrePolicyLabel(program.grePolicy)}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tuition (approx.)</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {formatMoney(program.tuitionAmount, program.tuitionCurrency)}/
            {program.tuitionPeriod === "YEAR" ? "year" : "program"}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Duration</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {program.durationMonths} months
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Acceptance rate</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {program.university.acceptanceRatePct !== null
              ? `${program.university.acceptanceRatePct}%`
              : "Not available"}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="surface-card space-y-4 p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Scores &amp; GPA guidelines
          </h2>
          {program.grePolicyNote && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {program.grePolicyNote}
            </p>
          )}
          <div className="space-y-3">
            <ScoreRangeBar
              label="Typical GRE Quant"
              low={program.greQuantLow}
              high={program.greQuantHigh}
            />
            <ScoreRangeBar
              label="Typical GRE Verbal"
              low={program.greVerbalLow}
              high={program.greVerbalHigh}
            />
          </div>
          <dl className="grid grid-cols-2 gap-3 pt-2 text-sm">
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Min GPA (4.0)
              </dt>
              <dd className="font-bold text-slate-900 dark:text-white">
                {program.gpaMin4 !== null ? program.gpaMin4.toFixed(2) : "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                GRE AWA guideline
              </dt>
              <dd className="font-bold text-slate-900 dark:text-white">
                {program.greAwaMin !== null
                  ? program.greAwaMin.toFixed(1)
                  : "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                IELTS minimum
              </dt>
              <dd className="font-bold text-slate-900 dark:text-white">
                {program.ieltsMin !== null
                  ? program.ieltsMin.toFixed(1)
                  : "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                TOEFL iBT min
              </dt>
              <dd className="font-bold text-slate-900 dark:text-white">
                {program.toeflMin !== null ? program.toeflMin : "Not available"}
              </dd>
            </div>
          </dl>
          {program.scoreDataNote && (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
              {program.scoreDataNote}
            </p>
          )}
        </section>

        <section className="surface-card space-y-4 p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Intakes, deadlines &amp; documents
          </h2>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Fall deadline
              </dt>
              <dd className="font-semibold text-slate-900 dark:text-white">
                {program.intakeFall
                  ? (program.deadlineFall ?? "Check official site")
                  : "Not offered"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Spring deadline
              </dt>
              <dd className="font-semibold text-slate-900 dark:text-white">
                {program.intakeSpring
                  ? (program.deadlineSpring ?? "Check official site")
                  : "Not offered"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Est. annual living cost (USD)
              </dt>
              <dd className="font-semibold text-slate-900 dark:text-white">
                {formatMoney(program.livingCostUsdApprox, "USD")}/yr
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Ranking source
              </dt>
              <dd className="text-slate-700 dark:text-slate-200">
                {program.university.rankingDisplay} ({program.university.rankingSource})
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Typical required documents
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-slate-600 dark:text-slate-300">
              {program.requiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={program.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
            >
              Visit official admissions page
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href={`/compare?slugs=${encodeURIComponent(program.slug)}`}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Add to comparison
            </Link>
          </div>
        </section>
      </div>

      <DisclaimerBanner />
    </div>
  );
}
