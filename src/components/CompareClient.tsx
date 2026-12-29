"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Plus, Share2, X } from "lucide-react";
import type { ProgramCandidate } from "@/lib/recommender";
import { useShortlist } from "@/lib/browser-storage";
import { formatGrePolicyLabel, formatMoney } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";

export function CompareClient({ programs }: { programs: ProgramCandidate[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pickerSlug, setPickerSlug] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { shortlist } = useShortlist();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const selectedSlugs = useMemo<string[]>(() => {
    const param = searchParams.get("slugs");
    if (param !== null) {
      return param
        .split(",")
        .map((s) => s.trim())
        .filter((s) => programs.some((p) => p.slug === s))
        .slice(0, 4);
    }
    const valid = shortlist.filter((s) => programs.some((p) => p.slug === s)).slice(0, 4);
    if (valid.length > 0) return valid;
    return ["gatech-ms-computer-science", "tum-msc-informatics", "tcd-msc-cs"].filter(
      (s) => programs.some((p) => p.slug === s),
    );
  }, [searchParams, programs, shortlist]);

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
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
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
            className="min-w-[220px] flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] disabled:opacity-50"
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
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-sm font-semibold text-[var(--on-primary)] transition hover:opacity-90 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </button>
        </div>

        <button
          type="button"
          onClick={copyLink}
          disabled={selected.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--mint-border)] bg-[var(--mint-tint)] px-3.5 py-2 text-sm font-semibold text-[var(--mint-ink)] hover:opacity-90 disabled:opacity-40"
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
        <div className="space-y-3 rounded-[20px] border border-[var(--marigold-border)] bg-[var(--marigold-tint)] px-4 py-3.5 text-sm text-[var(--marigold-ink)]">
          <p>
            Add at least <strong>2 programs</strong> (up to 4) to compare them side by
            side.
          </p>
          {selected.length === 1 && (
            <div className="flex flex-wrap gap-2">
              {selected.map((p) => (
                <span
                  key={p.slug}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  {p.university.name} — {p.degreeName}
                  <button
                    type="button"
                    onClick={() => removeProgram(p.slug)}
                    aria-label={`Remove ${p.university.name}`}
                    className="rounded-full p-0.5 text-[var(--ink-muted)] hover:bg-[var(--surface-warm)] hover:text-[var(--ink)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {selected.length >= 2 && (
        <>
          {/* Mobile stacked comparison cards (zero horizontal clipping on 390px viewports) */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {selected.map((p) => (
              <article
                key={p.slug}
                className="surface-card flex flex-col gap-3 p-5 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/programs/${p.slug}`}
                      className="text-base font-bold text-[var(--ink)] hover:text-[var(--mint-ink)] hover:underline"
                    >
                      {p.university.name}
                    </Link>
                    <p className="text-xs font-semibold text-[var(--mint-ink)]">
                      {p.degreeName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {p.university.city}, {p.university.country}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProgram(p.slug)}
                    aria-label={`Remove ${p.university.name}`}
                    className="rounded-full p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-deep)] hover:text-[var(--ink)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-[var(--surface-warm)] p-3 text-xs">
                  <div>
                    <dt className="text-[var(--ink-muted)]">GRE policy</dt>
                    <dd className="font-bold text-[var(--ink)]">
                      {formatGrePolicyLabel(p.grePolicy)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Tuition (approx.)</dt>
                    <dd className="font-bold text-[var(--ink)]">
                      {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                      {p.tuitionPeriod === "YEAR" ? "yr" : "program"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Duration</dt>
                    <dd className="font-semibold text-[var(--ink)]">
                      {p.durationMonths} months
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Min GPA (4.0)</dt>
                    <dd className="font-semibold text-[var(--ink)]">
                      {p.gpaMin4 !== null ? p.gpaMin4.toFixed(1) : "Not available"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">GRE Q / V</dt>
                    <dd className="font-semibold text-[var(--ink)]">
                      {p.greQuantLow !== null && p.greQuantHigh !== null
                        ? `${p.greQuantLow}–${p.greQuantHigh}`
                        : "N/A"}{" "}
                      /{" "}
                      {p.greVerbalLow !== null && p.greVerbalHigh !== null
                        ? `${p.greVerbalLow}–${p.greVerbalHigh}`
                        : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Fall / Spring</dt>
                    <dd className="font-semibold text-[var(--ink)]">
                      {p.intakeFall ? (p.deadlineFall ?? "Check site") : "No"} /{" "}
                      {p.intakeSpring ? (p.deadlineSpring ?? "Check site") : "No"}
                    </dd>
                  </div>
                </dl>

                <VerifiedBadge
                  lastVerifiedAt={p.lastVerifiedAt}
                  sourceUrl={p.sourceUrl}
                  sourceLabel="Official page"
                />
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-[22px] border border-[var(--border)] bg-[var(--surface)] md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-warm)]">
                  <th
                    scope="col"
                    className="w-44 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]"
                  >
                    Criteria
                  </th>
                  {selected.map((p) => (
                    <th key={p.slug} scope="col" className="px-4 py-3 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/programs/${p.slug}`}
                            className="text-sm font-bold text-[var(--ink)] hover:text-[var(--mint-ink)] hover:underline"
                          >
                            {p.university.name}
                          </Link>
                          <p className="text-xs font-medium text-[var(--mint-ink)]">
                            {p.degreeName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeProgram(p.slug)}
                          aria-label={`Remove ${p.university.name}`}
                          className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-deep)] hover:text-[var(--ink)]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Country &amp; City
                  </td>
                  {selected.map((p) => (
                    <td key={p.slug} className="px-4 py-3 text-[var(--ink-muted)]">
                      {p.university.city}, {p.university.country}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    GRE Policy
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.slug}
                      className="px-4 py-3 font-semibold text-[var(--ink)]"
                    >
                      {formatGrePolicyLabel(p.grePolicy)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Tuition (approx.)
                  </td>
                  {selected.map((p) => (
                    <td key={p.slug} className="px-4 py-3 text-[var(--ink-muted)]">
                      {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                      {p.tuitionPeriod === "YEAR" ? "yr" : "program"}
                      {p.tuitionUsdApprox !== null && (
                        <span className="block text-xs text-[var(--ink-muted)]">
                          (~{formatMoney(p.tuitionUsdApprox, "USD")})
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Duration
                  </td>
                  {selected.map((p) => (
                    <td key={p.slug} className="px-4 py-3 text-[var(--ink-muted)]">
                      {p.durationMonths} months
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Ranking source
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.slug}
                      className="px-4 py-3 text-xs text-[var(--ink-muted)]"
                    >
                      <span className="font-medium text-[var(--ink)]">
                        {p.university.rankingDisplay}
                      </span>
                      <span className="block text-[var(--ink-muted)]">
                        {p.university.rankingSource}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Score ranges (Q / V)
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.slug}
                      className="px-4 py-3 text-xs text-[var(--ink-muted)]"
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
                      {p.gpaMin4 !== null
                        ? `${p.gpaMin4.toFixed(1)}/4.0`
                        : "Not available"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    English min (IELTS / TOEFL)
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.slug}
                      className="px-4 py-3 text-xs text-[var(--ink-muted)]"
                    >
                      IELTS:{" "}
                      {p.ieltsMin !== null ? p.ieltsMin.toFixed(1) : "Not available"}
                      <br />
                      TOEFL: {p.toeflMin !== null ? p.toeflMin : "Not available"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Deadlines
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.slug}
                      className="px-4 py-3 text-xs text-[var(--ink-muted)]"
                    >
                      Fall: {p.intakeFall ? (p.deadlineFall ?? "Check site") : "No"}
                      <br />
                      Spring: {p.intakeSpring ? (p.deadlineSpring ?? "Check site") : "No"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
                    Required documents
                  </td>
                  {selected.map((p) => (
                    <td
                      key={p.slug}
                      className="px-4 py-3 text-xs text-[var(--ink-muted)]"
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
                  <td className="px-4 py-3 font-semibold text-[var(--ink-muted)]">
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
        </>
      )}
    </div>
  );
}
