"use client";

import { useMemo, useState } from "react";
import { Calculator, ChevronDown, Globe2 } from "lucide-react";
import {
  DEFAULT_EXCHANGE_RATES_TO_INR,
  calculateEducationLoan,
  calculateTotalCostOfStudy,
  type ExchangeRatesToInr,
} from "@/lib/loan";
import { formatInrCompact, formatLenderCategory, formatMoney } from "@/lib/format";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { CostBreakdownBar, RepaymentChart } from "@/components/Charts";
import { Tooltip } from "@/components/Tooltip";
import { PillarBadge, type PillarTone } from "@/components/ui/DeskPrimitives";

export interface LoanProviderView {
  id: string;
  slug: string;
  name: string;
  category: string;
  schemeName: string;
  currency: string;
  interestRateMinPct: number;
  interestRateMaxPct: number | null;
  rateType: string;
  collateralRequired: string;
  maxUnsecuredNote: string;
  maxLoanNote: string;
  processingFeeNote: string;
  moratoriumNote: string;
  repaymentTermNote: string;
  cosignerRequired: string;
  countriesCovered: string;
  eligibilitySummary: string;
  documents: string[];
  specialNotes: string | null;
  sourceUrl: string;
  lastVerifiedAt: string;
}

function lenderTone(category: string): PillarTone {
  switch (category) {
    case "PUBLIC_INDIA":
      return "mint";
    case "PRIVATE_INDIA":
      return "sky";
    case "INTERNATIONAL":
      return "iris";
    default:
      return "neutral";
  }
}

export function LoansClient({ providers }: { providers: LoanProviderView[] }) {
  const [category, setCategory] = useState("ALL");
  const [collateral, setCollateral] = useState("ALL");
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const [principalInr, setPrincipalInr] = useState(40_00_000);
  const [annualRatePct, setAnnualRatePct] = useState(9.5);
  const [tenureYears, setTenureYears] = useState(10);
  const [moratoriumMonths, setMoratoriumMonths] = useState(30);
  const [payInterestDuringMoratorium, setPayInterestDuringMoratorium] = useState(false);

  const [currency, setCurrency] = useState<keyof ExchangeRatesToInr>("USD");
  const [tuitionPerYear, setTuitionPerYear] = useState(32000);
  const [livingPerYear, setLivingPerYear] = useState(18000);
  const [durationYears, setDurationYears] = useState(2);
  const [travelAndVisaUsd, setTravelAndVisaUsd] = useState(3500);
  const [examAndAppsInr, setExamAndAppsInr] = useState(75000);
  const [rates, setRates] = useState<ExchangeRatesToInr>(DEFAULT_EXCHANGE_RATES_TO_INR);

  const filteredProviders = useMemo(
    () =>
      providers.filter((p) => {
        if (category !== "ALL" && p.category !== category) return false;
        if (collateral !== "ALL" && p.collateralRequired !== collateral) return false;
        return true;
      }),
    [providers, category, collateral],
  );

  const emiResult = useMemo(
    () =>
      calculateEducationLoan({
        principal: principalInr,
        annualRatePct,
        tenureYears,
        moratoriumMonths,
        payInterestDuringMoratorium,
      }),
    [
      principalInr,
      annualRatePct,
      tenureYears,
      moratoriumMonths,
      payInterestDuringMoratorium,
    ],
  );

  const costResult = useMemo(
    () =>
      calculateTotalCostOfStudy({
        currency,
        tuitionPerYear,
        livingPerYear,
        durationYears,
        travelAndVisaUsd,
        examAndAppsInr,
        rates,
      }),
    [
      currency,
      tuitionPerYear,
      livingPerYear,
      durationYears,
      travelAndVisaUsd,
      examAndAppsInr,
      rates,
    ],
  );

  const updateRate = (code: keyof ExchangeRatesToInr, value: number) => {
    if (!Number.isFinite(value) || value <= 0) return;
    setRates((prev) => ({ ...prev, [code]: value }));
  };

  const inputClass =
    "mt-1.5 w-full rounded-[14px] border-[1.5px] px-3.5 py-2.5 text-sm font-medium outline-none transition";

  const inputStyle = {
    backgroundColor: "var(--surface)",
    borderColor: "var(--border)",
    color: "var(--ink)",
  };

  return (
    <div className="space-y-14">
      {/* EMI Calculator */}
      <section id="calculator" aria-labelledby="emi-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <span
            style={{
              backgroundColor: "var(--marigold-tint)",
              color: "var(--marigold-ink)",
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
          >
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2
            id="emi-heading"
            style={{ color: "var(--ink)" }}
            className="font-display text-2xl font-extrabold"
          >
            Education loan EMI &amp; moratorium calculator
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-bento space-y-5 p-6 lg:col-span-5">
            <div>
              <label
                htmlFor="loan-principal"
                style={{ color: "var(--ink)" }}
                className="flex justify-between text-sm font-bold"
              >
                <span>Loan amount (INR)</span>
                <span style={{ color: "var(--marigold-ink)" }} className="tabular-nums">
                  {formatInrCompact(principalInr)}
                </span>
              </label>
              <input
                id="loan-principal"
                type="number"
                min={100000}
                max={30000000}
                step={100000}
                value={principalInr}
                onChange={(e) => setPrincipalInr(Number(e.target.value) || 0)}
                style={inputStyle}
                className={inputClass}
              />
              <input
                type="range"
                aria-label="Loan amount slider"
                min={500000}
                max={15000000}
                step={100000}
                value={Math.min(15000000, Math.max(500000, principalInr))}
                onChange={(e) => setPrincipalInr(Number(e.target.value))}
                style={{ accentColor: "var(--marigold-solid)" }}
                className="mt-2.5 w-full cursor-pointer"
              />
            </div>

            <div>
              <label
                htmlFor="loan-rate"
                style={{ color: "var(--ink)" }}
                className="flex justify-between text-sm font-bold"
              >
                <span>Annual interest rate</span>
                <span style={{ color: "var(--marigold-ink)" }} className="tabular-nums">
                  {annualRatePct.toFixed(2)}%
                </span>
              </label>
              <input
                id="loan-rate"
                type="number"
                min={4}
                max={20}
                step={0.05}
                value={annualRatePct}
                onChange={(e) => setAnnualRatePct(Number(e.target.value) || 0)}
                style={inputStyle}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="loan-tenure"
                  style={{ color: "var(--ink)" }}
                  className="text-sm font-bold"
                >
                  Repayment (years)
                </label>
                <input
                  id="loan-tenure"
                  type="number"
                  min={1}
                  max={20}
                  value={tenureYears}
                  onChange={(e) =>
                    setTenureYears(Math.max(1, Number(e.target.value) || 1))
                  }
                  style={inputStyle}
                  className={inputClass}
                />
              </div>
              <div>
                <div
                  style={{ color: "var(--ink)" }}
                  className="flex items-center gap-1 text-sm font-bold"
                >
                  <label htmlFor="loan-moratorium">Moratorium (mo)</label>
                  <Tooltip
                    term=""
                    definition="Study duration + grace period (often 24 + 6 = 30 months) before full EMIs begin."
                  />
                </div>
                <input
                  id="loan-moratorium"
                  type="number"
                  min={0}
                  max={60}
                  value={moratoriumMonths}
                  onChange={(e) =>
                    setMoratoriumMonths(Math.max(0, Number(e.target.value) || 0))
                  }
                  style={inputStyle}
                  className={inputClass}
                />
              </div>
            </div>

            <label
              style={{
                backgroundColor: "var(--surface-warm)",
                borderColor: "var(--border)",
                color: "var(--ink-muted)",
              }}
              className="flex cursor-pointer items-start gap-2.5 rounded-[16px] border p-3.5 text-xs leading-relaxed"
            >
              <input
                type="checkbox"
                checked={payInterestDuringMoratorium}
                onChange={(e) => setPayInterestDuringMoratorium(e.target.checked)}
                style={{ accentColor: "var(--mint-solid)" }}
                className="mt-0.5 h-4 w-4"
              />
              <span>
                Pay simple interest monthly during moratorium (~
                <strong style={{ color: "var(--ink)" }}>
                  {formatMoney(emiResult.monthlySimpleInterestDuringMoratorium, "INR")}/mo
                </strong>
                ). Keeps your principal from growing.
              </span>
            </label>
          </div>

          <div className="surface-bento flex flex-col justify-between gap-6 p-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                style={{
                  backgroundColor: "var(--mint-tint)",
                  borderColor: "var(--mint-border)",
                }}
                className="rounded-[20px] border p-4"
              >
                <p style={{ color: "var(--mint-ink)" }} className="text-xs font-semibold">
                  Monthly EMI (after moratorium)
                </p>
                <p
                  data-testid="emi-output"
                  style={{ color: "var(--ink)" }}
                  className="mt-1 font-display text-2xl font-extrabold tabular-nums"
                >
                  {formatMoney(emiResult.monthlyEmi, "INR")}
                </p>
              </div>
              <div
                style={{
                  backgroundColor: "var(--marigold-tint)",
                  borderColor: "var(--marigold-border)",
                }}
                className="rounded-[20px] border p-4"
              >
                <p
                  style={{ color: "var(--marigold-ink)" }}
                  className="text-xs font-semibold"
                >
                  Total interest paid
                </p>
                <p
                  style={{ color: "var(--ink)" }}
                  className="mt-1 font-display text-xl font-extrabold tabular-nums"
                >
                  {formatInrCompact(emiResult.totalInterestOverall)}
                </p>
                <p
                  style={{ color: "var(--marigold-ink)" }}
                  className="mt-0.5 text-[11px]"
                >
                  Incl. {formatInrCompact(emiResult.moratoriumSimpleInterest)} moratorium
                  SI
                </p>
              </div>
              <div
                style={{
                  backgroundColor: "var(--surface-warm)",
                  borderColor: "var(--border)",
                }}
                className="rounded-[20px] border p-4"
              >
                <p
                  style={{ color: "var(--ink-muted)" }}
                  className="text-xs font-semibold"
                >
                  Total repayment
                </p>
                <p
                  style={{ color: "var(--ink)" }}
                  className="mt-1 font-display text-xl font-extrabold tabular-nums"
                >
                  {formatInrCompact(emiResult.totalRepayment)}
                </p>
                <p style={{ color: "var(--ink-muted)" }} className="mt-0.5 text-[11px]">
                  Principal basis:{" "}
                  {formatInrCompact(emiResult.effectivePrincipalAtRepayment)}
                </p>
              </div>
            </div>

            <RepaymentChart schedule={emiResult.schedule} currencySymbol="₹" />

            <p style={{ color: "var(--ink-muted)" }} className="text-xs leading-relaxed">
              Moratorium simple interest assumes full principal drawn at month 1 as a
              conservative estimate. Banks disburse per semester, so real interest during
              study is typically lower.
            </p>
          </div>
        </div>
      </section>

      {/* Total Cost of Study Estimator */}
      <section id="cost-estimator" aria-labelledby="cost-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <span
            style={{
              backgroundColor: "var(--sky-tint)",
              color: "var(--sky-ink)",
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
          >
            <Globe2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2
            id="cost-heading"
            style={{ color: "var(--ink)" }}
            className="font-display text-2xl font-extrabold"
          >
            Total cost of study estimator
          </h2>
        </div>

        <div className="surface-bento space-y-6 p-6 sm:p-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="cost-currency"
                style={{ color: "var(--ink)" }}
                className="text-sm font-bold"
              >
                Tuition &amp; living currency
              </label>
              <select
                id="cost-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as keyof ExchangeRatesToInr)}
                style={inputStyle}
                className={inputClass}
              >
                {(["USD", "CAD", "GBP", "EUR", "AUD", "INR"] as const).map((c) => (
                  <option key={c} value={c}>
                    {c} (1 {c} = ₹{rates[c]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cost-tuition"
                style={{ color: "var(--ink)" }}
                className="text-sm font-bold"
              >
                Tuition per year ({currency})
              </label>
              <input
                id="cost-tuition"
                type="number"
                min={0}
                value={tuitionPerYear}
                onChange={(e) => setTuitionPerYear(Number(e.target.value) || 0)}
                style={inputStyle}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cost-living"
                style={{ color: "var(--ink)" }}
                className="text-sm font-bold"
              >
                Living cost per year ({currency})
              </label>
              <input
                id="cost-living"
                type="number"
                min={0}
                value={livingPerYear}
                onChange={(e) => setLivingPerYear(Number(e.target.value) || 0)}
                style={inputStyle}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cost-duration"
                style={{ color: "var(--ink)" }}
                className="text-sm font-bold"
              >
                Program length (years)
              </label>
              <input
                id="cost-duration"
                type="number"
                min={0.5}
                max={4}
                step={0.5}
                value={durationYears}
                onChange={(e) =>
                  setDurationYears(Math.max(0.5, Number(e.target.value) || 1))
                }
                style={inputStyle}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cost-travel"
                style={{ color: "var(--ink)" }}
                className="text-sm font-bold"
              >
                Travel, visa &amp; setup (USD)
              </label>
              <input
                id="cost-travel"
                type="number"
                min={0}
                value={travelAndVisaUsd}
                onChange={(e) => setTravelAndVisaUsd(Number(e.target.value) || 0)}
                style={inputStyle}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cost-exams"
                style={{ color: "var(--ink)" }}
                className="text-sm font-bold"
              >
                Exams, ASRs &amp; app fees (INR)
              </label>
              <input
                id="cost-exams"
                type="number"
                min={0}
                value={examAndAppsInr}
                onChange={(e) => setExamAndAppsInr(Number(e.target.value) || 0)}
                style={inputStyle}
                className={inputClass}
              />
            </div>
          </div>

          <div
            style={{
              backgroundColor: "var(--surface-warm)",
              borderColor: "var(--border)",
            }}
            className="rounded-[22px] border p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div>
                <p
                  style={{ color: "var(--ink-muted)" }}
                  className="text-xs font-semibold"
                >
                  Estimated total cost of study
                </p>
                <p
                  style={{ color: "var(--ink)" }}
                  className="font-display text-3xl font-extrabold tabular-nums"
                >
                  {formatInrCompact(costResult.totalInr)}{" "}
                  <span
                    style={{ color: "var(--ink-muted)" }}
                    className="font-sans text-sm font-semibold"
                  >
                    (~{formatMoney(costResult.totalUsdApprox, "USD")})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrincipalInr(costResult.totalInr)}
                style={{
                  backgroundColor: "var(--primary)",
                  color: "var(--on-primary)",
                }}
                className="cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition hover:scale-[1.03] active:scale-[0.97]"
              >
                Use in EMI calculator
              </button>
            </div>
            <CostBreakdownBar
              tuition={costResult.tuitionInr}
              living={costResult.livingInr}
              travel={costResult.travelAndVisaInr}
              exams={costResult.examAndAppsInr}
            />
          </div>

          <details
            style={{ borderColor: "var(--border)" }}
            className="rounded-[18px] border-[1.5px] p-4 text-xs"
          >
            <summary style={{ color: "var(--ink)" }} className="cursor-pointer font-bold">
              Edit indicative exchange-rate assumptions (estimates, not live FX)
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {(["USD", "EUR", "GBP", "CAD", "AUD"] as const).map((code) => (
                <label key={code} className="space-y-1">
                  <span
                    style={{ color: "var(--ink-muted)" }}
                    className="block font-semibold"
                  >
                    1 {code} in INR
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    value={rates[code]}
                    onChange={(e) => updateRate(code, Number(e.target.value))}
                    style={inputStyle}
                    className="w-full rounded-[12px] border-[1.5px] px-2.5 py-1.5 text-xs font-medium"
                  />
                </label>
              ))}
            </div>
          </details>
        </div>
      </section>

      {/* Lender Comparison Guide */}
      <section aria-labelledby="lenders-heading" className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="lenders-heading"
              style={{ color: "var(--ink)" }}
              className="font-display text-2xl font-extrabold"
            >
              Verified education loan lenders ({filteredProviders.length})
            </h2>
            <p style={{ color: "var(--ink-muted)" }} className="mt-1 text-sm">
              Color-coded by type: public banks in mint, private/NBFCs in sky, and
              international no-collateral options in iris.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter lender category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={inputStyle}
              className="cursor-pointer rounded-full border-[1.5px] px-3.5 py-2 text-xs font-semibold"
            >
              <option value="ALL">All lender types</option>
              <option value="PUBLIC_INDIA">Public-Sector Banks (India)</option>
              <option value="PRIVATE_INDIA">Private Banks &amp; NBFCs (India)</option>
              <option value="INTERNATIONAL">International Lenders</option>
            </select>

            <select
              aria-label="Filter collateral requirement"
              value={collateral}
              onChange={(e) => setCollateral(e.target.value)}
              style={inputStyle}
              className="cursor-pointer rounded-full border-[1.5px] px-3.5 py-2 text-xs font-semibold"
            >
              <option value="ALL">Collateral: Any</option>
              <option value="NO_COLLATERAL">No Collateral Only</option>
              <option value="BOTH">Secured &amp; Unsecured Options</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredProviders.map((lender) => {
            const expanded = expandedSlug === lender.slug;
            const tone = lenderTone(lender.category);
            const rateLabel =
              lender.interestRateMaxPct !== null
                ? `${lender.interestRateMinPct.toFixed(2)}% – ${lender.interestRateMaxPct.toFixed(2)}% p.a.`
                : `From ${lender.interestRateMinPct.toFixed(2)}% p.a. (ceiling varies)`;
            return (
              <article
                key={lender.slug}
                className="surface-card flex flex-col gap-3.5 p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <PillarBadge tone={tone}>
                      {formatLenderCategory(lender.category)}
                    </PillarBadge>
                    <h3
                      style={{ color: "var(--ink)" }}
                      className="font-display text-xl font-bold"
                    >
                      {lender.name}
                    </h3>
                    <p style={{ color: "var(--ink-muted)" }} className="text-xs">
                      {lender.schemeName} ({lender.currency})
                    </p>
                  </div>
                  <span
                    style={{
                      backgroundColor: "var(--surface-warm)",
                      color: "var(--ink)",
                    }}
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  >
                    {lender.rateType}
                  </span>
                </div>

                <dl
                  style={{
                    backgroundColor: "var(--surface-warm)",
                    borderColor: "var(--border)",
                  }}
                  className="grid grid-cols-2 gap-3 rounded-[16px] border p-3.5 text-xs"
                >
                  <div>
                    <dt style={{ color: "var(--ink-muted)" }}>Interest range</dt>
                    <dd
                      style={{ color: "var(--ink)" }}
                      className="mt-0.5 font-bold tabular-nums"
                    >
                      {rateLabel}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--ink-muted)" }}>Co-signer</dt>
                    <dd style={{ color: "var(--ink)" }} className="mt-0.5 font-bold">
                      {lender.cosignerRequired === "NO"
                        ? "Not required"
                        : lender.cosignerRequired === "YES"
                          ? "Required"
                          : "Depends on profile"}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt style={{ color: "var(--ink-muted)" }}>
                      Unsecured &amp; max limit
                    </dt>
                    <dd style={{ color: "var(--ink)" }} className="mt-0.5 font-medium">
                      {lender.maxUnsecuredNote}. {lender.maxLoanNote}.
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt style={{ color: "var(--ink-muted)" }}>
                      Processing fee &amp; moratorium
                    </dt>
                    <dd style={{ color: "var(--ink)" }} className="mt-0.5 font-medium">
                      {lender.processingFeeNote}. {lender.moratoriumNote}.
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setExpandedSlug(expanded ? null : lender.slug)}
                  aria-expanded={expanded}
                  style={{ color: "var(--sky-ink)" }}
                  className="inline-flex cursor-pointer items-center gap-1 self-start text-xs font-bold hover:underline"
                >
                  {expanded
                    ? "Hide eligibility & documents"
                    : "Show eligibility & documents"}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {expanded && (
                  <div
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--ink-muted)",
                    }}
                    className="space-y-2 border-t pt-3 text-xs leading-relaxed"
                  >
                    <p>
                      <strong style={{ color: "var(--ink)" }}>Repayment:</strong>{" "}
                      {lender.repaymentTermNote}
                    </p>
                    <p>
                      <strong style={{ color: "var(--ink)" }}>Countries:</strong>{" "}
                      {lender.countriesCovered}
                    </p>
                    <p>
                      <strong style={{ color: "var(--ink)" }}>Eligibility:</strong>{" "}
                      {lender.eligibilitySummary}
                    </p>
                    <div>
                      <strong style={{ color: "var(--ink)" }}>
                        Documents typically needed:
                      </strong>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {lender.documents.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                    {lender.specialNotes && (
                      <p className="italic opacity-90">{lender.specialNotes}</p>
                    )}
                  </div>
                )}

                <div className="mt-auto pt-1">
                  <VerifiedBadge
                    lastVerifiedAt={lender.lastVerifiedAt}
                    sourceUrl={lender.sourceUrl}
                    sourceLabel="Official lender site"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
