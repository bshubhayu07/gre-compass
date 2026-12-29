import type { Metadata } from "next";
import Link from "next/link";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/how-it-works",
  title: "How Recommendations Work",
  description:
    "Transparent explanation of the GPA conversion formulas, GRE policy handling, and Ambitious/Target/Safe rules powering the GRE Compass recommender.",
});

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          How recommendations work
        </h1>
        <p className="text-base text-[var(--ink-muted)]">
          No black-box ML scores or fake admission percentages — just plain, documented
          rules comparing your profile against verified program data.
        </p>
      </header>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">
          1. Grade scale conversion (indicative)
        </h2>
        <p className="text-sm text-[var(--ink-muted)]">
          Because universities in India use 10-point CGPA or percentage scales while North
          American programs quote 4.0 GPAs, we convert grades transparently:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--ink-muted)]">
          <li>
            <strong>10-point CGPA → Percentage:</strong> Common AICTE/CBSE baseline{" "}
            <code>CGPA × 9.5</code> (capped at 100%).
          </li>
          <li>
            <strong>Percentage → 4.0 GPA (piecewise):</strong> 85–100% → 3.8–4.0 • 75–84%
            → 3.4–3.8 • 65–74% → 3.0–3.4 • 55–64% → 2.5–3.0 • 40–54% → 2.0–2.5.
          </li>
        </ul>
        <p className="text-xs text-[var(--ink-muted)]">
          Always defer to your university&apos;s official conversion certificate or a
          credential evaluator (such as WES) when applying.
        </p>
      </section>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">
          2. Discrete signal rules (no magic weights)
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--ink-muted)]">
          <li>
            <strong>GRE Policy Check:</strong> If a program is{" "}
            <em>Not Accepted / Test-Blind</em>, GRE scores are ignored. If{" "}
            <em>Optional</em>, omitting the GRE causes zero penalty. If{" "}
            <em>Required / Strongly Recommended</em> and you are not taking it, the
            program receives a downward signal and clear warning.
          </li>
          <li>
            <strong>Published Score Ranges:</strong> When a program discloses typical
            admitted Quant/Verbal ranges, scoring at/above the upper bound adds +1; below
            the lower bound subtracts −1. When ranges are <em>not</em> officially
            published, we never invent them — we label them &ldquo;Not available&rdquo;.
          </li>
          <li>
            <strong>GPA Comparison:</strong> Compared against the program&apos;s published
            minimum GPA (or a documented tier benchmark if unpublished: Selective
            3.45–3.75, Strong 3.10–3.45, Accessible 2.75–3.10).
          </li>
          <li>
            <strong>Holistic Boosters:</strong> 1+ research papers add +1 for selective
            programs; 2+ years of work experience add +1 for Business Analytics.
          </li>
        </ul>
      </section>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">
          3. Ambitious / Target / Safe bucket rules
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs uppercase text-[var(--ink-muted)]">
              <tr>
                <th scope="col" className="py-2 pr-4">
                  University Tier
                </th>
                <th scope="col" className="py-2 pr-4">
                  Ambitious
                </th>
                <th scope="col" className="py-2 pr-4">
                  Target
                </th>
                <th scope="col" className="py-2">
                  Safe
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[var(--ink-muted)]">
              <tr>
                <td className="py-2 pr-4 font-semibold text-[var(--ink)]">Selective</td>
                <td className="py-2 pr-4">Signals &lt; 3</td>
                <td className="py-2 pr-4">Signals ≥ 3</td>
                <td className="py-2">— (never labeled Safe)</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-semibold text-[var(--ink)]">Strong</td>
                <td className="py-2 pr-4">Signals ≤ −2</td>
                <td className="py-2 pr-4">Signals −1 to +1</td>
                <td className="py-2">Signals ≥ +2</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-semibold text-[var(--ink)]">Accessible</td>
                <td className="py-2 pr-4">Signals ≤ −3</td>
                <td className="py-2 pr-4">Signals −2 to −1</td>
                <td className="py-2">Signals ≥ 0</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/recommender"
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--on-primary)] hover:opacity-90"
        >
          Try the recommender
        </Link>
        <Link
          href="/credits"
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-warm)]"
        >
          View data sources &amp; credits
        </Link>
      </div>

      <DisclaimerBanner text="This rubric is guidance only, not a prediction or admission guarantee. SOP quality, LOR strength, prerequisite coursework, research fit, and annual cohort competition heavily impact decisions." />
    </div>
  );
}
