"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  GitCompare,
  Lock,
  Share2,
} from "lucide-react";
import { COUNTRIES, FIELDS_OF_STUDY, type RecommendRequestInput } from "@/lib/validation";
import { convertGpa, type GpaScale } from "@/lib/gpa";
import {
  recommendPrograms,
  type ProgramCandidate,
  type RecommendationOutput,
  type RecommendedProgram,
} from "@/lib/recommender";
import { formatGrePolicyLabel, formatMoney } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { ScoreRangeBar } from "@/components/Charts";

const SHORTLIST_KEY = "gre-compass-shortlist";
const TOTAL_STEPS = 5;

const DEFAULT_FORM: RecommendRequestInput = {
  notTakingGre: false,
  greVerbal: 155,
  greQuant: 165,
  greAwa: 4.0,
  gpaScale: "CGPA_10",
  gpaValue: 8.2,
  field: "Computer Science",
  countries: ["USA", "Canada", "Germany"],
  budgetMaxUsdPerYear: 40000,
  intake: "FALL",
  workExperienceYears: 1,
  researchPapers: 0,
  englishTest: "NONE",
  englishScore: null,
};

function encodeShareState(input: RecommendRequestInput): string {
  const json = JSON.stringify(input);
  return btoa(unescape(encodeURIComponent(json)));
}

function decodeShareState(encoded: string): RecommendRequestInput | null {
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    const parsed = JSON.parse(json) as Partial<RecommendRequestInput>;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.countries)) {
      return null;
    }
    return {
      ...DEFAULT_FORM,
      ...parsed,
    };
  } catch {
    return null;
  }
}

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

export function RecommenderClient({
  staticPrograms,
}: {
  staticPrograms?: ProgramCandidate[];
} = {}) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<RecommendRequestInput>(DEFAULT_FORM);
  const [result, setResult] = useState<RecommendationOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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

  const liveConversion = useMemo(() => {
    try {
      return convertGpa(form.gpaValue, form.gpaScale);
    } catch {
      return null;
    }
  }, [form.gpaValue, form.gpaScale]);

  const submitRecommendation = useCallback(
    async (payload: RecommendRequestInput) => {
      setLoading(true);
      setError(null);
      if (staticPrograms && staticPrograms.length > 0) {
        setResult(recommendPrograms(staticPrograms, payload));
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error ?? "Could not compute recommendations.");
          return;
        }
        setResult(data as RecommendationOutput);
      } catch {
        setError("Network error while fetching recommendations. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [staticPrograms],
  );

  useEffect(() => {
    // Load shareable state from URL hash (#state=...) asynchronously so scores stay out of HTTP GET logs
    const hash = window.location.hash;
    if (!hash.startsWith("#state=")) return;
    const decoded = decodeShareState(hash.slice(7));
    if (!decoded) return;
    let active = true;
    if (staticPrograms && staticPrograms.length > 0) {
      queueMicrotask(() => {
        if (!active) return;
        setForm(decoded);
        setResult(recommendPrograms(staticPrograms, decoded));
      });
      return () => {
        active = false;
      };
    }
    fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(decoded),
    })
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = (await res.json()) as RecommendationOutput;
        if (!active) return;
        setForm(decoded);
        setResult(data);
      })
      .catch(() => {
        if (active) setError("Could not load shared recommendation state.");
      });
    return () => {
      active = false;
    };
  }, [staticPrograms]);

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

  const toggleCountry = (country: (typeof COUNTRIES)[number]) => {
    setForm((prev) => {
      const exists = prev.countries.includes(country);
      if (exists && prev.countries.length === 1) return prev;
      return {
        ...prev,
        countries: exists
          ? prev.countries.filter((c) => c !== country)
          : [...prev.countries, country],
      };
    });
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeShareState(form);
    const base = window.location.pathname.replace(/\/$/, "");
    const shareUrl = `${window.location.origin}${base}#state=${encoded}`;
    window.history.replaceState(null, "", `#state=${encoded}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback if clipboard denied
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const compareHref =
    shortlist.length >= 2
      ? `/compare?slugs=${encodeURIComponent(shortlist.slice(0, 4).join(","))}`
      : "/compare";

  const renderBucket = (
    title: string,
    subtitle: string,
    items: RecommendedProgram[],
    badgeStyle: string,
  ) => (
    <section className="space-y-3" aria-label={`${title} recommendations`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
            <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${badgeStyle}`}>
              {title}
            </span>
            <span>{items.length} program(s)</span>
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="surface-card p-4 text-sm text-slate-500 dark:text-slate-400">
          No programs landed in {title} for your current filters.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {items.map((p) => {
            const saved = shortlist.includes(p.slug);
            return (
              <article key={p.slug} className="surface-card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {p.university.country} • {p.university.city}
                    </p>
                    <h4 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                      <Link
                        href={`/programs/${p.slug}`}
                        className="hover:text-teal-700 hover:underline dark:hover:text-teal-400"
                      >
                        {p.university.name}
                      </Link>
                    </h4>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      {p.degreeName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(p.slug)}
                    aria-pressed={saved}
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

                {/* Flags */}
                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {formatGrePolicyLabel(p.grePolicy)}
                  </span>
                  {p.withinBudget === true && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200">
                      Within budget
                    </span>
                  )}
                  {p.withinBudget === false && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
                      Above tuition budget
                    </span>
                  )}
                </div>

                {/* Plain-language reasons */}
                <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {p.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>

                {/* Transparency metrics */}
                <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <div>
                      <span className="block text-slate-500 dark:text-slate-400">
                        Tuition (approx.)
                      </span>
                      <strong className="text-slate-900 dark:text-white">
                        {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                        {p.tuitionPeriod === "YEAR" ? "yr" : "total"}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-slate-500 dark:text-slate-400">
                        Acceptance rate
                      </span>
                      <strong className="text-slate-900 dark:text-white">
                        {p.university.acceptanceRatePct !== null
                          ? `${p.university.acceptanceRatePct}%`
                          : "Not available"}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-slate-500 dark:text-slate-400">
                        Min GPA (4.0)
                      </span>
                      <strong className="text-slate-900 dark:text-white">
                        {p.gpaMin4 !== null ? p.gpaMin4.toFixed(1) : "Not available"}
                      </strong>
                    </div>
                  </div>
                  <ScoreRangeBar
                    label="Typical GRE Quant"
                    low={p.greQuantLow}
                    high={p.greQuantHigh}
                    userScore={form.notTakingGre ? null : form.greQuant}
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {p.dataTransparencyNote}
                  </p>
                </div>

                <div className="mt-auto pt-1">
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
    </section>
  );

  // Results view
  if (result) {
    return (
      <div className="space-y-8">
        <div className="surface-card space-y-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                Guidance Summary • Not a prediction or guarantee
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {result.totalMatched} matching programs found
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Converted GPA:{" "}
                <strong className="text-slate-900 dark:text-white">
                  {result.convertedGpa.gpa4.toFixed(2)} / 4.0
                </strong>{" "}
                ({result.convertedGpa.percentage}% / {result.convertedGpa.cgpa10} CGPA) •{" "}
                {form.notTakingGre
                  ? "No GRE score"
                  : `GRE Q${form.greQuant ?? "–"} / V${form.greVerbal ?? "–"} / AWA ${form.greAwa ?? "–"}`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setStep(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Edit answers
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-200"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? "Link copied!" : "Copy shareable link"}
              </button>
              <Link
                href={compareHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
              >
                <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                Compare ({Math.min(4, shortlist.length)})
              </Link>
            </div>
          </div>

          <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <strong>Important:</strong> {result.disclaimer}{" "}
            <Link href="/how-it-works" className="underline">
              See how recommendations work
            </Link>
            .
          </p>
        </div>

        {renderBucket(
          "Ambitious",
          "Reach programs where admission is highly competitive relative to your current profile.",
          result.ambitious,
          "bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-200",
        )}
        {renderBucket(
          "Target",
          "Balanced programs matching your academic tier and GRE policy.",
          result.target,
          "bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-200",
        )}
        {renderBucket(
          "Safe",
          "Programs where your profile clears published minimums or typical tier benchmarks.",
          result.safe,
          "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200",
        )}
      </div>
    );
  }

  // Wizard view (1 focused step per screen)
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>
            Step {step} of {TOTAL_STEPS}
          </span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-teal-600 transition-all dark:bg-teal-400"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <div className="surface-card space-y-6 p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                What are your GRE scores?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Enter target/actual scores, or skip if you&apos;re applying without the
                GRE.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:text-white">
              <input
                type="checkbox"
                checked={form.notTakingGre}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notTakingGre: e.target.checked }))
                }
                className="h-4 w-4 accent-teal-700"
              />
              I&apos;m not taking the GRE (prioritize Optional / Not Considered programs)
            </label>

            {!form.notTakingGre && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Quantitative (130–170)
                  </span>
                  <input
                    type="number"
                    min={130}
                    max={170}
                    value={form.greQuant ?? 165}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        greQuant: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Verbal (130–170)
                  </span>
                  <input
                    type="number"
                    min={130}
                    max={170}
                    value={form.greVerbal ?? 155}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        greVerbal: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    AWA (0.0–6.0)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    step={0.5}
                    value={form.greAwa ?? 4.0}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        greAwa: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                What is your undergraduate grade?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Choose your native university scale — we convert it transparently below.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "CGPA_10", label: "10-pt CGPA" },
                  { id: "PERCENTAGE", label: "Percentage %" },
                  { id: "GPA_4", label: "4.0 GPA" },
                ] as { id: GpaScale; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    const defaultVal =
                      s.id === "CGPA_10" ? 8.2 : s.id === "PERCENTAGE" ? 78 : 3.5;
                    setForm((prev) => ({
                      ...prev,
                      gpaScale: s.id,
                      gpaValue: defaultVal,
                    }));
                  }}
                  aria-pressed={form.gpaScale === s.id}
                  className={`rounded-lg py-2.5 text-xs font-semibold transition sm:text-sm ${
                    form.gpaScale === s.id
                      ? "bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950"
                      : "border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Your grade (
                {form.gpaScale === "PERCENTAGE"
                  ? "0–100"
                  : form.gpaScale === "CGPA_10"
                    ? "0–10"
                    : "0–4.0"}
                )
              </span>
              <input
                type="number"
                min={0}
                max={
                  form.gpaScale === "PERCENTAGE"
                    ? 100
                    : form.gpaScale === "CGPA_10"
                      ? 10
                      : 4
                }
                step={0.1}
                value={form.gpaValue}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, gpaValue: Number(e.target.value) }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            {liveConversion && (
              <div className="rounded-xl bg-teal-50 p-4 text-xs text-teal-950 dark:bg-teal-950/50 dark:text-teal-100">
                <p className="font-semibold">Indicative equivalent across scales:</p>
                <div className="mt-2 grid grid-cols-3 gap-2 font-bold">
                  <span>{liveConversion.gpa4.toFixed(2)} / 4.0</span>
                  <span>{liveConversion.cgpa10.toFixed(2)} / 10</span>
                  <span>{liveConversion.percentage.toFixed(1)}%</span>
                </div>
                <p className="mt-2 text-[11px] opacity-80">{liveConversion.note}</p>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Which field and intake are you targeting?
              </h2>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Target field of study
              </span>
              <select
                value={form.field}
                onChange={(e) => setForm((prev) => ({ ...prev, field: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="ALL">Explore all 9 fields</option>
                {FIELDS_OF_STUDY.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Preferred intake
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["FALL", "SPRING", "EITHER"] as const).map((intake) => (
                  <button
                    key={intake}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, intake }))}
                    aria-pressed={form.intake === intake}
                    className={`rounded-lg py-2.5 text-xs font-semibold transition sm:text-sm ${
                      form.intake === intake
                        ? "bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950"
                        : "border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    }`}
                  >
                    {intake === "FALL"
                      ? "Fall (Aug/Sep)"
                      : intake === "SPRING"
                        ? "Spring (Jan)"
                        : "Either"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Preferred countries &amp; annual tuition budget
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Pick one or more destinations. Programs above budget are still shown but
                clearly flagged.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {COUNTRIES.map((country) => {
                const selected = form.countries.includes(country);
                return (
                  <button
                    key={country}
                    type="button"
                    onClick={() => toggleCountry(country)}
                    aria-pressed={selected}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                      selected
                        ? "border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    }`}
                  >
                    {country}
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1">
              <span className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span>Max annual tuition comfort (USD approx.)</span>
                <span className="text-teal-700 dark:text-teal-400">
                  {formatMoney(form.budgetMaxUsdPerYear ?? 40000, "USD")}/yr
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={75000}
                step={2500}
                value={form.budgetMaxUsdPerYear ?? 40000}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    budgetMaxUsdPerYear: Number(e.target.value),
                  }))
                }
                className="w-full accent-teal-700"
              />
            </label>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Optional extras (holistic profile)
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Skip any field you don&apos;t have yet.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Work experience (years)
                </span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.5}
                  value={form.workExperienceYears ?? 0}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      workExperienceYears: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Research papers / publications
                </span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={form.researchPapers ?? 0}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      researchPapers: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  English test taken
                </span>
                <select
                  value={form.englishTest ?? "NONE"}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      englishTest: e.target.value as "NONE" | "IELTS" | "TOEFL",
                      englishScore: null,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="NONE">Not taken yet</option>
                  <option value="IELTS">IELTS Academic (0–9)</option>
                  <option value="TOEFL">TOEFL iBT (0–120)</option>
                </select>
              </label>

              {form.englishTest !== "NONE" && (
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {form.englishTest} score
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={form.englishTest === "IELTS" ? 9 : 120}
                    step={form.englishTest === "IELTS" ? 0.5 : 1}
                    value={form.englishScore ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        englishScore:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </label>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <p>
                <strong>Privacy note:</strong> Your scores, grades, and budget are{" "}
                <strong>not stored or logged</strong> on our server. They are used once in
                memory to generate your shortlist and immediately discarded.
              </p>
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
          >
            {error}
          </p>
        )}

        {/* Navigation buttons */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-5 dark:border-slate-800">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
            >
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={() => void submitRecommendation(form)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950"
            >
              {loading ? "Matching programs..." : "See my recommendations"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
