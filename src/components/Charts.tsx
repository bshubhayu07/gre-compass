import type { AmortizationYear } from "@/lib/loan";
import { formatInrCompact } from "@/lib/format";

/**
 * Lightweight, accessible SVG charts styled with Warm Study Desk semantic tokens.
 */
export function RepaymentChart({
  schedule,
  currencySymbol = "₹",
}: {
  schedule: AmortizationYear[];
  currencySymbol?: string;
}) {
  if (schedule.length === 0) return null;

  const maxTotal = Math.max(1, ...schedule.map((y) => y.principalPaid + y.interestPaid));
  const width = 640;
  const height = 240;
  const padLeft = 56;
  const padBottom = 34;
  const padTop = 18;
  const padRight = 16;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const barW = Math.max(8, plotW / schedule.length - 8);

  const fmtTick = (val: number) => {
    if (currencySymbol === "₹") return formatInrCompact(val);
    if (val >= 1000) return `${currencySymbol}${Math.round(val / 1000)}k`;
    return `${currencySymbol}${Math.round(val)}`;
  };

  return (
    <figure className="w-full" aria-label="Yearly loan repayment chart">
      <div
        style={{ color: "var(--ink-muted)" }}
        className="mb-3 flex flex-wrap items-center gap-4 text-xs font-medium"
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: "var(--mint-solid)" }}
          />
          Principal paid
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: "var(--marigold-solid)" }}
          />
          Interest paid
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Stacked bar chart showing annual principal and interest payments across ${schedule.length} years`}
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                style={{ stroke: "var(--border-strong)" }}
                strokeOpacity={0.55}
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                style={{ fill: "var(--ink-muted)" }}
              >
                {fmtTick(maxTotal * ratio)}
              </text>
            </g>
          );
        })}

        {schedule.map((row, idx) => {
          const x = padLeft + (idx * plotW) / schedule.length + 4;
          const pH = (row.principalPaid / maxTotal) * plotH;
          const iH = (row.interestPaid / maxTotal) * plotH;
          const pY = padTop + plotH - pH;
          const iY = pY - iH;

          return (
            <g key={row.year}>
              <rect
                x={Number(x.toFixed(2))}
                y={Number(pY.toFixed(2))}
                width={Number(barW.toFixed(2))}
                height={Number(Math.max(1, pH).toFixed(2))}
                rx={5}
                style={{ fill: "var(--mint-solid)" }}
              >
                <title>
                  {`Year ${row.year}: Principal ${fmtTick(row.principalPaid)}, Interest ${fmtTick(row.interestPaid)}, Balance ${fmtTick(row.endingBalance)}`}
                </title>
              </rect>
              <rect
                x={Number(x.toFixed(2))}
                y={Number(iY.toFixed(2))}
                width={Number(barW.toFixed(2))}
                height={Number(Math.max(0, iH).toFixed(2))}
                rx={5}
                style={{ fill: "var(--marigold-solid)" }}
              >
                <title>{`Year ${row.year}: Interest ${fmtTick(row.interestPaid)}`}</title>
              </rect>
              {(schedule.length <= 12 ||
                row.year % 2 === 1 ||
                row.year === schedule.length) && (
                <text
                  x={Number((x + barW / 2).toFixed(2))}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  style={{ fill: "var(--ink-muted)" }}
                >
                  Y{row.year}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/**
 * Horizontal stacked breakdown bar for Total Cost of Study.
 */
export function CostBreakdownBar({
  tuition,
  living,
  travel,
  exams,
}: {
  tuition: number;
  living: number;
  travel: number;
  exams: number;
}) {
  const total = Math.max(1, tuition + living + travel + exams);
  const segments = [
    { label: "Tuition", value: tuition, color: "var(--mint-solid)" },
    { label: "Living", value: living, color: "var(--sky-solid)" },
    { label: "Travel & Visa", value: travel, color: "var(--marigold-solid)" },
    { label: "Exams & Apps", value: exams, color: "var(--iris-solid)" },
  ];

  return (
    <div className="space-y-3">
      <div
        style={{ backgroundColor: "var(--surface-deep)" }}
        className="flex h-4 w-full overflow-hidden rounded-full"
        role="img"
        aria-label="Proportional cost of study breakdown"
      >
        {segments.map((s) => (
          <div
            key={s.label}
            style={{
              width: `${((s.value / total) * 100).toFixed(2)}%`,
              backgroundColor: s.color,
            }}
            title={`${s.label}: ${Math.round((s.value / total) * 100)}%`}
          />
        ))}
      </div>
      <div
        style={{ color: "var(--ink-muted)" }}
        className="flex flex-wrap gap-4 text-xs font-medium"
      >
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            {s.label} ({Math.round((s.value / total) * 100)}%)
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Accessible GRE score range visual (130–170 scale).
 */
export function ScoreRangeBar({
  label,
  low,
  high,
  userScore,
}: {
  label: string;
  low: number | null;
  high: number | null;
  userScore?: number | null;
}) {
  if (low === null || high === null) {
    return (
      <div style={{ color: "var(--ink-muted)" }} className="text-xs">
        {label}: <span className="font-semibold">Not available</span>
      </div>
    );
  }
  const toPct = (v: number) => ((Math.min(170, Math.max(130, v)) - 130) / 40) * 100;
  return (
    <div className="space-y-1">
      <div style={{ color: "var(--ink-muted)" }} className="flex justify-between text-xs">
        <span>{label}</span>
        <span style={{ color: "var(--ink)" }} className="font-semibold">
          {low}–{high}
          {userScore ? ` (You: ${userScore})` : ""}
        </span>
      </div>
      <div
        style={{ backgroundColor: "var(--surface-deep)" }}
        className="relative h-2.5 w-full rounded-full"
      >
        <div
          className="absolute top-0 h-full rounded-full"
          style={{
            backgroundColor: "var(--sky-solid)",
            left: `${toPct(low)}%`,
            width: `${Math.max(3, toPct(high) - toPct(low))}%`,
          }}
        />
        {userScore !== undefined && userScore !== null && (
          <div
            className="absolute top-1/2 h-4 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{
              left: `${toPct(userScore)}%`,
              backgroundColor: "var(--primary)",
              borderColor: "var(--surface)",
            }}
            title={`Your score: ${userScore}`}
          />
        )}
      </div>
    </div>
  );
}
