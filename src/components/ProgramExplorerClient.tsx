"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, GitCompare, Search } from "lucide-react";
import type { ProgramCandidate } from "@/lib/recommender";
import { COUNTRIES, FIELDS_OF_STUDY, GRE_POLICIES } from "@/lib/validation";
import { formatGrePolicyLabel, formatMoney } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";

const SHORTLIST_KEY = "gre-compass-shortlist";
const SHORTLIST_EVENT = "gre-compass-shortlist-change";

function readShortlistSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(SHORTLIST_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribeShortlist(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SHORTLIST_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SHORTLIST_EVENT, cb);
  };
}

function policyBadgeClasses(policy: string): string {
  switch (policy) {
    case "NOT_ACCEPTED":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200";
    case "OPTIONAL":
      return "bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-200";
    case "STRONGLY_RECOMMENDED":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200";
    default:
      return "bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-200";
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
  const [field, setField] = useState(initialField);
  const [country, setCountry] = useState("ALL");
  const [grePolicy, setGrePolicy] = useState("ALL");

  const rawShortlist = useSyncExternalStore(
    subscribeShortlist,
    readShortlistSnapshot,
    () => "[]",
  );
  const shortlist = useMemo<string[]>(() => {
    try {
      const arr = JSON.parse(rawShortlist);
      return Array.isArray(arr)
        ? arr.filter((x): x is string => typeof x === "string").slice(0, 12)
        : [];
    } catch {
      return [];
    }
  }, [rawShortlist]);

  const toggleShortlist = (slug: string) => {
    const next = shortlist.includes(slug)
      ? shortlist.filter((s) => s !== slug)
      : [...shortlist, slug].slice(0, 12);
    try {
      window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(SHORTLIST_EVENT));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return programs.filter((p) => {
      if (field !== "ALL" && p.field !== field) return false;
      if (country !== "ALL" && p.university.country !== country) return false;
      if (grePolicy !== "ALL" && p.grePolicy !== grePolicy) return false;
      if (!q) return true;
      return `${p.university.name} ${p.university.shortName} ${p.university.city} ${p.university.country} ${p.degreeName} ${p.field}`
        .toLowerCase()
        .includes(q);
    });
  }, [programs, query, field, country, grePolicy]);

  const compareHref =
    shortlist.length >= 2
      ? `/compare?slugs=${encodeURIComponent(shortlist.slice(0, 4).join(","))}`
      : "/compare";

  return (
    <div className="space-y-5">
      <div className="surface-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Showing{" "}
          <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> of{" "}
          {programs.length} verified programs
        </p>

        <Link
          href={compareHref}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-100 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-200"
        >
          <GitCompare className="h-4 w-4" aria-hidden="true" />
          Compare shortlist ({Math.min(4, shortlist.length)})
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slate-600 dark:text-slate-300">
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
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {p.university.country} • {p.university.city}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                      <Link
                        href={`/programs/${p.slug}`}
                        className="hover:text-teal-700 hover:underline dark:hover:text-teal-400"
                      >
                        {p.university.name}
                      </Link>
                    </h3>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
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
                        ? "bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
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

                <dl className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3 dark:bg-slate-800/60">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">
                      Tuition (approx.)
                    </dt>
                    <dd className="font-bold text-slate-900 dark:text-white">
                      {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                      {p.tuitionPeriod === "YEAR" ? "yr" : "total"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Duration</dt>
                    <dd className="font-bold text-slate-900 dark:text-white">
                      {p.durationMonths} mo
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Min GPA (4.0)</dt>
                    <dd className="font-bold text-slate-900 dark:text-white">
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
