import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getCreditsData } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";
import { formatReadableDate } from "@/lib/format";
import { GRE_GENERAL_OVERVIEW } from "@/data/gre-guide";

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  path: "/credits",
  title: "Data Sources & Credits",
  description:
    "Official ETS, university admissions, and education loan lender sources used in GRE Compass with last-verified dates.",
});

export default async function CreditsPage() {
  const { universities, loans, subjects } = await getCreditsData();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          Data Sources &amp; Credits
        </h1>
        <p className="max-w-3xl text-base text-[var(--ink-muted)]">
          Every record in GRE Compass stores an official <code>https://</code> source URL
          and last-verified date. Unpublished attributes (such as non-disclosed admitted
          GRE ranges or acceptance rates) are rendered as &ldquo;Not available&rdquo;
          rather than guessed.
        </p>
      </header>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">
          Official ETS Sources (GRE General &amp; Subject Tests)
        </h2>
        <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
          <li>
            <a
              href={GRE_GENERAL_OVERVIEW.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--mint-ink)] underline"
            >
              ETS GRE General Test Overview
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>{" "}
            — verified {formatReadableDate(GRE_GENERAL_OVERVIEW.lastVerifiedAt)}
          </li>
          <li>
            <a
              href={GRE_GENERAL_OVERVIEW.feesSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--mint-ink)] underline"
            >
              ETS GRE Fees &amp; Services
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>{" "}
            — verified {formatReadableDate(GRE_GENERAL_OVERVIEW.lastVerifiedAt)}
          </li>
          {subjects.slice(0, 3).map((s) => (
            <li key={s.slug}>
              <a
                href={s.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--mint-ink)] underline"
              >
                {s.name}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>{" "}
              — verified {formatReadableDate(s.lastVerifiedAt)}
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">
          Education Loan Lenders ({loans.length})
        </h2>
        <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
          {loans.map((l) => (
            <li key={l.slug} className="text-[var(--ink-muted)]">
              <a
                href={l.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--mint-ink)] underline"
              >
                {l.name}
              </a>{" "}
              <span className="text-xs text-[var(--ink-muted)]">
                ({l.schemeName} • {l.lastVerifiedAt})
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-[var(--ink)]">
          University Admissions Sources ({universities.length})
        </h2>
        <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {universities.map((u) => (
            <li key={u.slug} className="text-[var(--ink-muted)]">
              <a
                href={u.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--mint-ink)] underline"
              >
                {u.name}
              </a>{" "}
              <span className="text-xs text-[var(--ink-muted)]">
                ({u.country} • {u.lastVerifiedAt})
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-[var(--ink-muted)]">
        Visual icons provided by Lucide React (ISC License). All charts are custom inline
        SVGs with zero third-party image assets requiring photo licensing.
      </p>
    </div>
  );
}
