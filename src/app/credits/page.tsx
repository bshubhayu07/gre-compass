import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatReadableDate } from "@/lib/format";
import { GRE_GENERAL_OVERVIEW } from "@/data/gre-guide";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Data Sources & Credits",
  description:
    "Official ETS, university admissions, and education loan lender sources used in GRE Compass with last-verified dates.",
};

export default async function CreditsPage() {
  const [universities, loans, subjects] = await Promise.all([
    prisma.university.findMany({ orderBy: [{ country: "asc" }, { name: "asc" }] }),
    prisma.loanProvider.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
    prisma.subjectTest.findMany({ orderBy: [{ status: "desc" }, { name: "asc" }] }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Data Sources &amp; Credits
        </h1>
        <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
          Every record in GRE Compass stores an official <code>https://</code> source URL
          and last-verified date. Unpublished attributes (such as non-disclosed admitted
          GRE ranges or acceptance rates) are rendered as &ldquo;Not available&rdquo;
          rather than guessed.
        </p>
      </header>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Official ETS Sources (GRE General &amp; Subject Tests)
        </h2>
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
          <li>
            <a
              href={GRE_GENERAL_OVERVIEW.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-teal-700 underline dark:text-teal-400"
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
              className="inline-flex items-center gap-1 font-medium text-teal-700 underline dark:text-teal-400"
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
                className="inline-flex items-center gap-1 font-medium text-teal-700 underline dark:text-teal-400"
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
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Education Loan Lenders ({loans.length})
        </h2>
        <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
          {loans.map((l) => (
            <li key={l.slug} className="text-slate-700 dark:text-slate-200">
              <a
                href={l.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-700 underline dark:text-teal-400"
              >
                {l.name}
              </a>{" "}
              <span className="text-xs text-slate-500">
                ({l.schemeName} • {l.lastVerifiedAt})
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-card space-y-3 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          University Admissions Sources ({universities.length})
        </h2>
        <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {universities.map((u) => (
            <li key={u.slug} className="text-slate-700 dark:text-slate-200">
              <a
                href={u.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-700 underline dark:text-teal-400"
              >
                {u.name}
              </a>{" "}
              <span className="text-xs text-slate-500">
                ({u.country} • {u.lastVerifiedAt})
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Visual icons provided by Lucide React (ISC License). All charts are custom inline
        SVGs with zero third-party image assets requiring photo licensing.
      </p>
    </div>
  );
}
