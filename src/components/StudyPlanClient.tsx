"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Calendar, Download, Printer } from "lucide-react";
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
    const ics = buildStudyPlanIcs(plan);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gre-compass-${prefs.weeks}-week-plan.ics`;
    a.click();
    URL.revokeObjectURL(url);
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
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gre-compass-${prefs.weeks}-week-plan.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="surface-card no-print grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="text-sm font-semibold text-slate-900 dark:text-white">
            Plan length
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {([4, 8, 12] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => updatePrefs({ weeks: w })}
                aria-pressed={prefs.weeks === w}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  prefs.weeks === w
                    ? "bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                {w} weeks
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="sp-target"
            className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white"
          >
            <span>Target total score</span>
            <span className="text-teal-700 dark:text-teal-400">
              {prefs.targetScore}/340
            </span>
          </label>
          <input
            id="sp-target"
            type="range"
            min={280}
            max={340}
            step={1}
            value={prefs.targetScore}
            onChange={(e) => updatePrefs({ targetScore: Number(e.target.value) })}
            className="mt-3 w-full accent-teal-700"
          />
        </div>

        <div>
          <label
            htmlFor="sp-current"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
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
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="sp-hours"
            className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white"
          >
            <span>Hours per day (6 days/wk)</span>
            <span className="text-teal-700 dark:text-teal-400">
              {prefs.hoursPerDay} hrs
            </span>
          </label>
          <input
            id="sp-hours"
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={prefs.hoursPerDay}
            onChange={(e) => updatePrefs({ hoursPerDay: Number(e.target.value) })}
            className="mt-3 w-full accent-teal-700"
          />
        </div>

        <div>
          <label
            htmlFor="sp-date"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Target test date (optional)
          </label>
          <input
            id="sp-date"
            type="date"
            value={prefs.testDateIso}
            onChange={(e) => updatePrefs({ testDateIso: e.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="sp-priority"
            className="text-sm font-semibold text-slate-900 dark:text-white"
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
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="BALANCED">Balanced (50/50)</option>
            <option value="QUANT_FOCUS">Extra Quant Focus (60/40)</option>
            <option value="VERBAL_FOCUS">Extra Verbal Focus (60/40)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-5 sm:flex-row sm:items-center dark:border-teal-900/70 dark:bg-teal-950/40">
        <div className="space-y-1">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            {plan.weeks}-Week Plan • ~{plan.totalHours} total study hours
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {plan.intensityLabel}
            {plan.scoreGap !== null && plan.scoreGap > 0
              ? ` • Target gain: +${plan.scoreGap} points`
              : ""}
          </p>
          {plan.paceWarning && (
            <p className="pt-1 text-xs font-medium text-amber-800 dark:text-amber-200">
              {plan.paceWarning}
            </p>
          )}
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Export .ics
          </button>
          <button
            type="button"
            onClick={downloadTxt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
                <p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                  Week {w.week}
                  {w.startDateIso ? ` • Starting ${w.startDateIso}` : ""}
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {w.phase}: {w.focusTitle}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {w.hoursTarget} hrs
              </span>
            </div>

            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div>
                <strong className="text-slate-900 dark:text-white">Quant:</strong>{" "}
                {w.quantTasks.join(" • ")}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Verbal:</strong>{" "}
                {w.verbalTasks.join(" • ")}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">AWA:</strong>{" "}
                {w.awaTasks.join(" • ")}
              </div>
            </div>

            <p className="mt-auto rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
              <strong>Weekly milestone:</strong> {w.milestone}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
