"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Plus, Share2, X } from "lucide-react";
import type { ProgramCandidate } from "@/lib/recommender";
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

export function CompareClient({ programs }: { programs: ProgramCandidate[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pickerSlug, setPickerSlug] = useState("");
  const [copied, setCopied] = useState(false);

  const rawShortlist = useSyncExternalStore(
    subscribeShortlist,
    readShortlistSnapshot,
    () => "[]",
  );

  const selectedSlugs = useMemo<string[]>(() => {
    const param = searchParams.get("slugs");
    if (param !== null) {
      return param
        .split(",")
        .map((s) => s.trim())
        .filter((s) => programs.some((p) => p.slug === s))
        .slice(0, 4);
    }
    try {
      const arr = JSON.parse(rawShortlist);
      if (Array.isArray(arr)) {
        const valid = arr
          .filter((x): x is string => typeof x === "string")
          .filter((s) => programs.some((p) => p.slug === s))
          .slice(0, 4);
        if (valid.length > 0) return valid;
      }
    } catch {
      // ignore
    }
    return ["gatech-ms-computer-science", "tum-msc-informatics", "tcd-msc-cs"].filter(
      (s) => programs.some((p) => p.slug === s),
    );
  }, [searchParams, programs, rawShortlist]);

  const syncSlugs = (next: string[]) => {
    const qs =
      next.length > 0 ? `?slugs=${encodeURIComponent(next.join(","))}` : "?slugs=";
    router.replace(`/compare${qs}`, { scroll: false });
  };

  const selected = useMemo(
    () =>
      selectedSlugs
        .map((s) => programs.find((p) => p.slug === s))
        .filter((p): p is ProgramCandidate => Boolean(p)),
    [selectedSlugs, programs],
  );

  const addProgram = () => {
    if (!pickerSlug || selectedSlugs.includes(pickerSlug) || selectedSlugs.length >= 4) {
      return;
    }
    syncSlugs([...selectedSlugs, pickerSlug]);
    setPickerSlug("");
  };

  const removeProgram = (slug: string) => {
    syncSlugs(selectedSlugs.filter((s) => s !== slug));
  };

  const copyLink = async () => {
    const base = window.location.pathname.replace(/\/$/, "");
    const url = `${window.location.origin}${base}?slugs=${encodeURIComponent(
      selectedSlugs.join(","),
    )}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const available = programs.filter((p) => !selectedSlugs.includes(p.slug));

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <label htmlFor="compare-picker" className="sr-only">
            Add a program to compare
          </label>
          <select
            id="compare-picker"
            value={pickerSlug}
            onChange={(e) => setPickerSlug(e.target.value)}
            disabled={selectedSlugs.length >= 4}
            className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">
              {selectedSlugs.length >= 4
                ? "Maximum 4 programs selected"
                : "Add a program (up to 4)..."}
            </option>
            {available.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.university.shortName} — {p.degreeName} ({p.university.country})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addProgram}
            disabled={!pickerSlug || selectedSlugs.length >= 4}
            className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-40 dark:bg-teal-500 dark:text-slate-950"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </button>
        </div>

        <button
          type="button"
          onClick={copyLink}
          disabled={selected.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-100 disabled:opacity-40 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-200"
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? "Link copied!" : "Copy share link"}
        </button>
      </div>

      {selected.length < 2 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          Add at least <strong>2 programs</strong> (up to 4) to compare them side by side.
        </p>
      )}

      {selected.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                <th className="w-44 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Criteria
                </th>
                {selected.map((p) => (
                  <th key={p.slug} className="px-4 py-3 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/programs/${p.slug}`}
                          className="text-sm font-bold text-slate-900 hover:text-teal-700 hover:underline dark:text-white dark:hover:text-teal-400"
                        >
                          {p.university.name}
                        </Link>
                        <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                          {p.degreeName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeProgram(p.slug)}
                        aria-label={`Remove ${p.university.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Country &amp; City
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-slate-600 dark:text-slate-300"
                  >
                    {p.university.city}, {p.university.country}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  GRE Policy
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 font-semibold text-slate-900 dark:text-white"
                  >
                    {formatGrePolicyLabel(p.grePolicy)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Tuition (approx.)
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-slate-700 dark:text-slate-200"
                  >
                    {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                    {p.tuitionPeriod === "YEAR" ? "yr" : "program"}
                    {p.tuitionUsdApprox !== null && (
                      <span className="block text-xs text-slate-500">
                        (~{formatMoney(p.tuitionUsdApprox, "USD")})
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Duration
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-slate-600 dark:text-slate-300"
                  >
                    {p.durationMonths} months
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Ranking source
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">
                      {p.university.rankingDisplay}
                    </span>
                    <span className="block text-slate-500">
                      {p.university.rankingSource}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Score ranges (Q / V)
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300"
                  >
                    Q:{" "}
                    {p.greQuantLow !== null && p.greQuantHigh !== null
                      ? `${p.greQuantLow}–${p.greQuantHigh}`
                      : "Not available"}
                    <br />
                    V:{" "}
                    {p.greVerbalLow !== null && p.greVerbalHigh !== null
                      ? `${p.greVerbalLow}–${p.greVerbalHigh}`
                      : "Not available"}
                    <br />
                    Min GPA:{" "}
                    {p.gpaMin4 !== null ? `${p.gpaMin4.toFixed(1)}/4.0` : "Not available"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  English min (IELTS / TOEFL)
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300"
                  >
                    IELTS: {p.ieltsMin !== null ? p.ieltsMin.toFixed(1) : "Not available"}
                    <br />
                    TOEFL: {p.toeflMin !== null ? p.toeflMin : "Not available"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Deadlines
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300"
                  >
                    Fall: {p.intakeFall ? (p.deadlineFall ?? "Check site") : "No"}
                    <br />
                    Spring: {p.intakeSpring ? (p.deadlineSpring ?? "Check site") : "No"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Required documents
                </td>
                {selected.map((p) => (
                  <td
                    key={p.slug}
                    className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <ul className="list-disc space-y-0.5 pl-4">
                      {p.requiredDocuments.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                  Verification
                </td>
                {selected.map((p) => (
                  <td key={p.slug} className="px-4 py-3">
                    <VerifiedBadge
                      lastVerifiedAt={p.lastVerifiedAt}
                      sourceUrl={p.sourceUrl}
                      sourceLabel="Official page"
                    />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
