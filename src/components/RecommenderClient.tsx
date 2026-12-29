"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import {
  COUNTRIES,
  FIELDS_OF_STUDY,
  type Country,
  type RecommendRequestInput,
} from "@/lib/constants";
import { decodeShareJson, encodeShareJson, useShortlist } from "@/lib/browser-storage";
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

const TOTAL_STEPS = 5;

const DEFAULT_FORM: RecommendRequestInput = {
  notTakingGre: false,
  greVerbal: 154,
  greQuant: 162,
  greAwa: 4.0,
  gpaScale: "CGPA_10",
  gpaValue: 7.8,
  field: "Computer Science",
  countries: ["USA", "Canada", "Germany", "Ireland"],
  budgetMaxUsdPerYear: 45000,
  intake: "FALL",
  workExperienceYears: 1,
  researchPapers: 0,
  englishTest: "NONE",
  englishScore: null,
};

const VALID_COUNTRIES = new Set<string>(COUNTRIES);
const VALID_SCALES = new Set<string>(["PERCENTAGE", "CGPA_10", "GPA_4"]);
const VALID_INTAKES = new Set<string>(["FALL", "SPRING", "EITHER"]);

function decodeShareState(encoded: string): RecommendRequestInput | null {
  try {
    const raw = decodeShareJson(encoded);
    if (!raw || typeof raw !== "object") return null;
    const p = raw as Partial<RecommendRequestInput>;
    if (!Array.isArray(p.countries)) return null;
    const safeCountries = p.countries.filter(
      (c): c is Country => typeof c === "string" && VALID_COUNTRIES.has(c),
    );
    if (safeCountries.length === 0) return null;
    return {
      ...DEFAULT_FORM,
      ...p,
      countries: safeCountries.slice(0, 6),
      gpaScale:
        typeof p.gpaScale === "string" && VALID_SCALES.has(p.gpaScale)
          ? p.gpaScale
          : DEFAULT_FORM.gpaScale,
      intake:
        typeof p.intake === "string" && VALID_INTAKES.has(p.intake)
          ? p.intake
          : DEFAULT_FORM.intake,
    };
  } catch {
    return null;
  }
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
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { shortlist, toggleShortlist } = useShortlist();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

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

  const toggleCountry = (country: Country) => {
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
    const encoded = encodeShareJson(form);
    const base = window.location.pathname.replace(/\/$/, "");
    const shareUrl = `${window.location.origin}${base}#state=${encoded}`;
    window.history.replaceState(null, "", `#state=${encoded}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback if clipboard denied
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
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
          <h3 className="flex items-center gap-2 text-xl font-bold text-[var(--ink)]">
            <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${badgeStyle}`}>
              {title}
            </span>
            <span>{items.length} program(s)</span>
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="surface-card p-4 text-sm text-[var(--ink-muted)]">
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
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                      {p.university.country} • {p.university.city}
                    </p>
                    <h4 className="mt-0.5 text-base font-bold text-[var(--ink)]">
                      <Link
                        href={`/programs/${p.slug}`}
                        className="hover:text-[var(--mint-ink)] hover:underline"
                      >
                        {p.university.name}
                      </Link>
                    </h4>
                    <p className="text-sm font-medium text-[var(--ink-muted)]">
                      {p.degreeName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(p.slug)}
                    aria-pressed={saved}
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

                {/* Flags */}
                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <span className="rounded-full bg-[var(--surface-warm)] px-2.5 py-0.5 text-[var(--ink-muted)]">
                    {formatGrePolicyLabel(p.grePolicy)}
                  </span>
                  {p.withinBudget === true && (
                    <span className="rounded-full bg-[var(--mint-tint)] px-2.5 py-0.5 text-[var(--mint-ink)]">
                      Within budget
                    </span>
                  )}
                  {p.withinBudget === false && (
                    <span className="rounded-full bg-[var(--marigold-tint)] px-2.5 py-0.5 text-[var(--marigold-ink)]">
                      Above tuition budget
                    </span>
                  )}
                </div>

                {/* Plain-language reasons */}
                <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {p.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>

                {/* Transparency metrics */}
                <div className="space-y-2 rounded-xl bg-[var(--surface-warm)] p-3 text-xs">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <div>
                      <span className="block text-[var(--ink-muted)]">
                        Tuition (approx.)
                      </span>
                      <strong className="text-[var(--ink)]">
                        {formatMoney(p.tuitionAmount, p.tuitionCurrency)}/
                        {p.tuitionPeriod === "YEAR" ? "yr" : "total"}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[var(--ink-muted)]">
                        Acceptance rate
                      </span>
                      <strong className="text-[var(--ink)]">
                        {p.university.acceptanceRatePct !== null
                          ? `${p.university.acceptanceRatePct}%`
                          : "Not available"}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[var(--ink-muted)]">Min GPA (4.0)</span>
                      <strong className="text-[var(--ink)]">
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
                  <p className="text-[11px] text-[var(--ink-muted)]">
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
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--mint-ink)]">
                Guidance Summary • Not a prediction or guarantee
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ink)]">
                {result.totalMatched} matching programs found
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Converted GPA:{" "}
                <strong className="text-[var(--ink)]">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-warm)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Edit answers
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--mint-border)] bg-[var(--mint-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--mint-ink)] hover:opacity-90"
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90"
              >
                <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                Compare ({Math.min(4, shortlist.length)})
              </Link>
            </div>
          </div>

          <p className="rounded-xl bg-[var(--marigold-tint)] p-3 text-xs leading-relaxed text-[var(--marigold-ink)]">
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
          "bg-[var(--coral-tint)] text-[var(--coral-ink)] ",
        )}
        {renderBucket(
          "Target",
          "Balanced programs matching your academic tier and GRE policy.",
          result.target,
          "bg-[var(--sky-tint)] text-[var(--sky-ink)] ",
        )}
        {renderBucket(
          "Safe",
          "Programs where your profile clears published minimums or typical tier benchmarks.",
          result.safe,
          "bg-[var(--mint-tint)] text-[var(--mint-ink)] ",
        )}
      </div>
    );
  }

  // Wizard view (1 focused step per screen)
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-[var(--ink-muted)]">
          <span>
            Step {step} of {TOTAL_STEPS}
          </span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-deep)]">
          <div
            className="h-full rounded-full bg-[var(--mint-solid)] transition-all"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <div className="surface-card space-y-6 p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[var(--ink)]">
                What are your GRE scores?
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Enter target/actual scores, or skip if you&apos;re applying without the
                GRE.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--border)] p-3.5 text-sm font-medium text-[var(--ink)]">
              <input
                type="checkbox"
                checked={form.notTakingGre}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notTakingGre: e.target.checked }))
                }
                className="h-4 w-4 accent-[var(--mint-solid)]"
              />
              I&apos;m not taking the GRE (prioritize Optional / Not Considered programs)
            </label>

            {!form.notTakingGre && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                    className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                    className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                    className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[var(--ink)]">
                What is your undergraduate grade?
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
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
                      ? "bg-[var(--primary)] text-[var(--on-primary)] "
                      : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)]   "
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--ink)]"
              />
            </label>

            {liveConversion && (
              <div className="rounded-xl border border-[var(--mint-border)] bg-[var(--mint-tint)] p-4 text-xs text-[var(--mint-ink)]">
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
              <h2 className="text-xl font-bold text-[var(--ink)]">
                Which field and intake are you targeting?
              </h2>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                Target field of study
              </span>
              <select
                value={form.field}
                onChange={(e) => setForm((prev) => ({ ...prev, field: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--ink)]"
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
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                        ? "bg-[var(--primary)] text-[var(--on-primary)] "
                        : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)]   "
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
              <h2 className="text-xl font-bold text-[var(--ink)]">
                Preferred countries &amp; annual tuition budget
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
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
                        ? "border-[var(--mint-solid)] bg-[var(--mint-tint)] text-[var(--mint-ink)]"
                        : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]"
                    }`}
                  >
                    {country}
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1">
              <span className="flex justify-between text-xs font-semibold text-[var(--ink-muted)]">
                <span>Max annual tuition comfort (USD approx.)</span>
                <span className="text-[var(--mint-ink)]">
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
                className="w-full accent-[var(--mint-solid)]"
              />
            </label>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[var(--ink)]">
                Optional extras (holistic profile)
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Skip any field you don&apos;t have yet.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                >
                  <option value="NONE">Not taken yet</option>
                  <option value="IELTS">IELTS Academic (0–9)</option>
                  <option value="TOEFL">TOEFL iBT (0–120)</option>
                </select>
              </label>

              {form.englishTest !== "NONE" && (
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--ink-muted)]">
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
                    className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </label>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-warm)] p-3.5 text-xs text-[var(--ink-muted)]">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mint-ink)]"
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
            className="rounded-lg border border-[var(--coral-border)] bg-[var(--coral-tint)] px-3 py-2 text-xs font-medium text-[var(--coral-ink)]"
          >
            {error}
          </p>
        )}

        {/* Navigation buttons */}
        <div className="flex items-center justify-between border-t border-[var(--border)] pt-5">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink-muted)] transition hover:bg-[var(--surface-warm)] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-[var(--on-primary)] transition hover:opacity-90"
            >
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={() => void submitRecommendation(form)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-[var(--on-primary)] transition hover:opacity-90 disabled:opacity-60"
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
