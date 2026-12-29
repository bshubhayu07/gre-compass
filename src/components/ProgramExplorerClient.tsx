"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, GitCompare, Search } from "lucide-react";
import type { ProgramCandidate } from "@/lib/recommender";
import { COUNTRIES, FIELDS_OF_STUDY, GRE_POLICIES } from "@/lib/constants";
import { useShortlist } from "@/lib/browser-storage";
import { formatGrePolicyLabel, formatMoney } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";

function policyBadgeClasses(policy: string): string {
  switch (policy) {
    case "NOT_ACCEPTED":
      return "bg-[var(--mint-tint)] text-[var(--mint-ink)] ";
    case "OPTIONAL":
      return "bg-[var(--sky-tint)] text-[var(--sky-ink)] ";
    case "STRONGLY_RECOMMENDED":
      return "bg-[var(--marigold-tint)] text-[var(--marigold-ink)] ";
    default:
      return "bg-[var(--coral-tint)] text-[var(--coral-ink)] ";
  }
}

export function ProgramExplorerClient({
  programs,
  initialField = "ALL",
}: {
  programs: ProgramCandidate[];
  initialField?: string;
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [field, setField] = useState(initialField);
  const [country, setCountry] = useState("ALL");
  const [grePolicy, setGrePolicy] = useState("ALL");

  const { shortlist, toggleShortlist } = useShortlist();

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return programs.filter((p) => {
      if (field !== "ALL" && p.field !== field) return false;
      if (country !== "ALL" && p.university.country !== country) return false;
      if (grePolicy !== "ALL" && p.grePolicy !== grePolicy) return false;
      if (!q) return true;
      return `${p.university.name} ${p.university.shortName} ${p.university.city} ${p.university.country} ${p.degreeName} ${p.field}`
        .toLowerCase()
        .includes(q);
    });
  }, [programs, deferredQuery, field, country, grePolicy]);

  const compareHref =
    shortlist.length >= 2
      ? `/compare?slugs=${encodeURIComponent(shortlist.slice(0, 4).join(","))}`
      : "/compare";

  return (
    <div className="space-y-5">
      <div className="surface-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="program-search" className="sr-only">
            Search universities or programs
          </label>
          <input
            id="program-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search university, city, degree..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm text-[var(--ink)]"
          />
        </div>

        <div>
          <label htmlFor="filter-field" className="sr-only">
            Field of study
          </label>
          <select
            id="filter-field"
            value={field}
            onChange={(e) => setField(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="ALL">All fields (9)</option>
            {FIELDS_OF_STUDY.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-country" className="sr-only">
            Country
          </label>
          <select
            id="filter-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="ALL">All countries (6)</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-gre" className="sr-only">
            GRE policy
          </label>
          <select
            id="filter-gre"
            value={grePolicy}
            onChange={(e) => setGrePolicy(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="ALL">All GRE policies</option>
            {GRE_POLICIES.map((gp) => (
              <option key={gp} value={gp}>
                {formatGrePolicyLabel(gp)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--ink-muted)]">
          Showing <strong className="text-[var(--ink)]">{filtered.length}</strong> of{" "}
          {programs.length} verified programs
        </p>

        <Link
          href={compareHref}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--mint-border)] bg-[var(--mint-tint)] px-3.5 py-2 text-sm font-semibold text-[var(--mint-ink)] transition hover:opacity-90"
        >
          <GitCompare className="h-4 w-4" aria-hidden="true" />
          Compare shortlist ({Math.min(4, shortlist.length)})
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-[var(--ink-muted)]">
          No programs match these filters. Try widening the field, country, or GRE policy.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((p) => {
            const saved = shortlist.includes(p.slug);
            return (
              <article key={p.slug} className="surface-card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                      {p.university.country} • {p.university.city}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-[var(--ink)]">
                      <Link
                        href={`/programs/${p.slug}`}
                        className="hover:text-[var(--mint-ink)] hover:underline"
                      >
                        {p.university.name}
                      </Link>
                    </h3>
                    <p className="text-sm font-medium text-[var(--ink-muted)]">
                      {p.degreeName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(p.slug)}
                    aria-pressed={saved}
                    aria-label={
                      saved
                        ? `Remove ${p.university.shortName} from shortlist`
                        : `Save ${p.university.shortName} to shortlist`
                    }
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      saved
                        ? "bg-[var(--primary)] text-[var(--on-primary)] "
                        : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]   "
                    }`}
                  >
                    {saved ? (
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {saved ? "Saved" : "Save"}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-[var(--surface-warm)] px-2.5 py-0.5 font-medium text-[var(--ink-muted)]">
                    {p.field}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${policyBadgeClasses(
                      p.grePolicy,
                    )}`}
                  >
                    {formatGrePolicyLabel(p.grePolicy)}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-warm)] p-3 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-[var(--ink-muted)]">Tuition (approx.)</dt>
                    <dd className="font-bold text-[var(--ink)]">
                      {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                      {p.tuitionPeriod === "YEAR" ? "yr" : "total"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Duration</dt>
                    <dd className="font-bold text-[var(--ink)]">{p.durationMonths} mo</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Min GPA (4.0)</dt>
                    <dd className="font-bold text-[var(--ink)]">
                      {p.gpaMin4 !== null ? p.gpaMin4.toFixed(1) : "Not available"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto space-y-2 pt-1">
                  <VerifiedBadge
                    lastVerifiedAt={p.lastVerifiedAt}
                    sourceUrl={p.sourceUrl}
                    sourceLabel="Official page"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
