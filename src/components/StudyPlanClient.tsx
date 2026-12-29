"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Calendar, Download, Printer } from "lucide-react";
import { downloadTextFile } from "@/lib/browser-storage";
import {
  buildStudyPlanIcs,
  generateStudyPlan,
  type StudyPlanWeeks,
} from "@/lib/study-plan";

const STORAGE_KEY = "gre-compass-study-plan";
const CHANGE_EVENT = "gre-compass-study-plan-change";

interface StudyPrefs {
  weeks: StudyPlanWeeks;
  targetScore: number;
  currentScore: string;
  hoursPerDay: number;
  testDateIso: string;
  quantPriority: "BALANCED" | "QUANT_FOCUS" | "VERBAL_FOCUS";
}

const DEFAULT_PREFS: StudyPrefs = {
  weeks: 8,
  targetScore: 320,
  currentScore: "300",
  hoursPerDay: 2.5,
  testDateIso: "",
  quantPriority: "BALANCED",
};

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_PREFS);

function readPrefsSnapshot(): string {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_SNAPSHOT;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function subscribePrefs(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

export function StudyPlanClient() {
  const raw = useSyncExternalStore(
    subscribePrefs,
    readPrefsSnapshot,
    () => DEFAULT_SNAPSHOT,
  );

  const prefs = useMemo<StudyPrefs>(() => {
    try {
      const s = JSON.parse(raw) as Partial<StudyPrefs>;
      return {
        weeks: s.weeks === 4 || s.weeks === 8 || s.weeks === 12 ? s.weeks : 8,
        targetScore: typeof s.targetScore === "number" ? s.targetScore : 320,
        currentScore: typeof s.currentScore === "string" ? s.currentScore : "300",
        hoursPerDay: typeof s.hoursPerDay === "number" ? s.hoursPerDay : 2.5,
        testDateIso: typeof s.testDateIso === "string" ? s.testDateIso : "",
        quantPriority:
          s.quantPriority === "BALANCED" ||
          s.quantPriority === "QUANT_FOCUS" ||
          s.quantPriority === "VERBAL_FOCUS"
            ? s.quantPriority
            : "BALANCED",
      };
    } catch {
      return DEFAULT_PREFS;
    }
  }, [raw]);

  const updatePrefs = (patch: Partial<StudyPrefs>) => {
    const next = { ...prefs, ...patch };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  const parsedCurrent =
    prefs.currentScore.trim() === "" ? null : Number(prefs.currentScore);

  const plan = useMemo(
    () =>
      generateStudyPlan({
        weeks: prefs.weeks,
        targetScore: prefs.targetScore,
        currentScore:
          parsedCurrent !== null && Number.isFinite(parsedCurrent) ? parsedCurrent : null,
        hoursPerDay: prefs.hoursPerDay,
        testDateIso: prefs.testDateIso || null,
        quantPriority: prefs.quantPriority,
      }),
    [
      prefs.weeks,
      prefs.targetScore,
      parsedCurrent,
      prefs.hoursPerDay,
      prefs.testDateIso,
      prefs.quantPriority,
    ],
  );

  const downloadIcs = () => {
    downloadTextFile(
      buildStudyPlanIcs(plan),
      `gre-compass-${prefs.weeks}-week-plan.ics`,
      "text/calendar;charset=utf-8",
    );
  };

  const downloadTxt = () => {
    const lines = [
      `GRE Compass — ${plan.weeks}-Week Study Plan`,
      `Target Score: ${prefs.targetScore} | Total Study Hours: ~${plan.totalHours} (${plan.intensityLabel})`,
      plan.paceWarning ? `Note: ${plan.paceWarning}` : "",
      "",
      ...plan.schedule.flatMap((w) => [
        `Week ${w.week}${w.startDateIso ? ` (starting ${w.startDateIso})` : ""} — ${w.phase} (${w.hoursTarget} hrs)`,
        `  Focus: ${w.focusTitle}`,
        ...w.quantTasks.map((t) => `  - Quant: ${t}`),
        ...w.verbalTasks.map((t) => `  - Verbal: ${t}`),
        ...w.awaTasks.map((t) => `  - AWA: ${t}`),
        `  Milestone: ${w.milestone}`,
        "",
      ]),
    ];
    downloadTextFile(
      lines.join("\n"),
      `gre-compass-${prefs.weeks}-week-plan.txt`,
      "text/plain;charset=utf-8",
    );
  };

  return (
    <div className="space-y-8">
      <div className="surface-card no-print grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <fieldset>
          <legend className="text-sm font-semibold text-[var(--ink)]">Plan length</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {([4, 8, 12] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => updatePrefs({ weeks: w })}
                aria-pressed={prefs.weeks === w}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  prefs.weeks === w
                    ? "bg-[var(--primary)] text-[var(--on-primary)] "
                    : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]   "
                }`}
              >
                {w} weeks
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="sp-target"
            className="flex justify-between text-sm font-semibold text-[var(--ink)]"
          >
            <span>Target total score</span>
            <span className="text-[var(--mint-ink)]">{prefs.targetScore}/340</span>
          </label>
          <input
            id="sp-target"
            type="range"
            min={280}
            max={340}
            step={1}
            value={prefs.targetScore}
            onChange={(e) => updatePrefs({ targetScore: Number(e.target.value) })}
            className="mt-3 w-full accent-[var(--mint-solid)]"
          />
        </div>

        <div>
          <label htmlFor="sp-current" className="text-sm font-semibold text-[var(--ink)]">
            Current diagnostic score (optional)
          </label>
          <input
            id="sp-current"
            type="number"
            min={260}
            max={340}
            value={prefs.currentScore}
            onChange={(e) => updatePrefs({ currentScore: e.target.value })}
            placeholder="e.g. 300"
            className="mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
          />
        </div>

        <div>
          <label
            htmlFor="sp-hours"
            className="flex justify-between text-sm font-semibold text-[var(--ink)]"
          >
            <span>Hours per day (6 days/wk)</span>
            <span className="text-[var(--mint-ink)]">{prefs.hoursPerDay} hrs</span>
          </label>
          <input
            id="sp-hours"
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={prefs.hoursPerDay}
            onChange={(e) => updatePrefs({ hoursPerDay: Number(e.target.value) })}
            className="mt-3 w-full accent-[var(--mint-solid)]"
          />
        </div>

        <div>
          <label htmlFor="sp-date" className="text-sm font-semibold text-[var(--ink)]">
            Target test date (optional)
          </label>
          <input
            id="sp-date"
            type="date"
            value={prefs.testDateIso}
            onChange={(e) => updatePrefs({ testDateIso: e.target.value })}
            className="mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
          />
        </div>

        <div>
          <label
            htmlFor="sp-priority"
            className="text-sm font-semibold text-[var(--ink)]"
          >
            Section emphasis
          </label>
          <select
            id="sp-priority"
            value={prefs.quantPriority}
            onChange={(e) =>
              updatePrefs({
                quantPriority: e.target.value as
                  | "BALANCED"
                  | "QUANT_FOCUS"
                  | "VERBAL_FOCUS",
              })
            }
            className="mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="BALANCED">Balanced (50/50)</option>
            <option value="QUANT_FOCUS">Extra Quant Focus (60/40)</option>
            <option value="VERBAL_FOCUS">Extra Verbal Focus (60/40)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--mint-border)] bg-[var(--mint-tint)] p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-lg font-bold text-[var(--ink)]">
            {plan.weeks}-Week Plan • ~{plan.totalHours} total study hours
          </p>
          <p className="text-sm text-[var(--ink-muted)]">
            {plan.intensityLabel}
            {plan.scoreGap !== null && plan.scoreGap > 0
              ? ` • Target gain: +${plan.scoreGap} points`
              : ""}
          </p>
          {plan.paceWarning && (
            <p className="pt-1 text-xs font-medium text-[var(--marigold-ink)]">
              {plan.paceWarning}
            </p>
          )}
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Export .ics
          </button>
          <button
            type="button"
            onClick={downloadTxt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-warm)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-warm)]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plan.schedule.map((w) => (
          <article key={w.week} className="surface-card flex flex-col gap-3 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--mint-ink)]">
                  Week {w.week}
                  {w.startDateIso ? ` • Starting ${w.startDateIso}` : ""}
                </p>
                <h3 className="text-base font-bold text-[var(--ink)]">
                  {w.phase}: {w.focusTitle}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--surface-warm)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-muted)]">
                {w.hoursTarget} hrs
              </span>
            </div>

            <div className="space-y-2 text-sm text-[var(--ink-muted)]">
              <div>
                <strong className="text-[var(--ink)]">Quant:</strong>{" "}
                {w.quantTasks.join(" • ")}
              </div>
              <div>
                <strong className="text-[var(--ink)]">Verbal:</strong>{" "}
                {w.verbalTasks.join(" • ")}
              </div>
              <div>
                <strong className="text-[var(--ink)]">AWA:</strong>{" "}
                {w.awaTasks.join(" • ")}
              </div>
            </div>

            <p className="mt-auto rounded-xl bg-[var(--surface-warm)] px-3 py-2 text-xs font-medium text-[var(--ink-muted)]">
              <strong>Weekly milestone:</strong> {w.milestone}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
