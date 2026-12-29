"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Calendar, CheckCircle2, Download, RotateCcw } from "lucide-react";
import { downloadTextFile } from "@/lib/browser-storage";
import { ROADMAP_STAGES } from "@/data/roadmap";
import { escapeIcsText } from "@/lib/study-plan";

const CHECK_KEY = "gre-compass-roadmap-checked";
const CHECK_EVENT = "gre-compass-roadmap-change";

function readCheckedSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(CHECK_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribeChecked(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHECK_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHECK_EVENT, cb);
  };
}

export function RoadmapClient() {
  const rawChecked = useSyncExternalStore(
    subscribeChecked,
    readCheckedSnapshot,
    () => "[]",
  );
  const checkedSet = useMemo(() => {
    try {
      const arr = JSON.parse(rawChecked);
      if (Array.isArray(arr)) {
        return new Set(arr.filter((x): x is string => typeof x === "string"));
      }
    } catch {
      // ignore
    }
    return new Set<string>();
  }, [rawChecked]);

  const [targetIntakeDate, setTargetIntakeDate] = useState("2027-09-01");

  const saveChecked = (next: Set<string>) => {
    try {
      window.localStorage.setItem(CHECK_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(CHECK_EVENT));
  };

  const toggleTask = (taskId: string) => {
    const next = new Set(checkedSet);
    if (next.has(taskId)) next.delete(taskId);
    else next.add(taskId);
    saveChecked(next);
  };

  const allTasks = ROADMAP_STAGES.flatMap((s) => s.tasks);
  const doneCount = allTasks.filter((t) => checkedSet.has(t.id)).length;
  const pct = Math.round((doneCount / allTasks.length) * 100);

  const downloadMarkdown = () => {
    const lines = [
      `# GRE Compass — Personal Application Checklist`,
      `Target Intake Date: ${targetIntakeDate || "Not set"}`,
      `Progress: ${doneCount}/${allTasks.length} (${pct}%)`,
      "",
      ...ROADMAP_STAGES.flatMap((s) => [
        `## ${s.timeframeLabel}: ${s.title}`,
        ...s.tasks.map((t) => `- [${checkedSet.has(t.id) ? "x" : " "}] ${t.text}`),
        "",
      ]),
    ];
    downloadTextFile(
      lines.join("\n"),
      "gre-compass-checklist.md",
      "text/markdown;charset=utf-8",
    );
  };

  const downloadIcs = () => {
    const base = new Date(`${targetIntakeDate}T09:00:00Z`);
    if (Number.isNaN(base.getTime())) return;

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//GRE Compass//Application Roadmap//EN",
      "CALSCALE:GREGORIAN",
    ];

    for (const s of ROADMAP_STAGES) {
      const dt = new Date(base.getTime());
      dt.setUTCMonth(dt.getUTCMonth() - s.monthsBeforeIntake);
      const y = dt.getUTCFullYear();
      const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
      const d = String(dt.getUTCDate()).padStart(2, "0");
      lines.push("BEGIN:VEVENT");
      lines.push(`UID:gre-compass-${s.id}@grecompass.local`);
      lines.push(`DTSTART;VALUE=DATE:${y}${m}${d}`);
      lines.push(`SUMMARY:${escapeIcsText(`MS Abroad Milestone: ${s.title}`)}`);
      lines.push(
        `DESCRIPTION:${escapeIcsText(`${s.summary}\nTasks:\n- ${s.tasks.map((t) => t.text).join("\n- ")}`)}`,
      );
      lines.push("END:VEVENT");
    }
    lines.push("END:VCALENDAR");

    downloadTextFile(
      lines.join("\r\n"),
      "gre-compass-application-deadlines.ics",
      "text/calendar;charset=utf-8",
    );
  };

  return (
    <div className="space-y-6">
      {/* Progress & Controls */}
      <div className="surface-card flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-[var(--ink)]">
              Your checklist progress: {doneCount} of {allTasks.length} done ({pct}%)
            </span>
            <button
              type="button"
              onClick={() => saveChecked(new Set())}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-[var(--surface-deep)]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Application checklist completion"
          >
            <div
              className="h-full rounded-full bg-[var(--mint-solid)] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-semibold text-[var(--ink-muted)]">
            Target intake start
            <input
              type="date"
              value={targetIntakeDate}
              onChange={(e) => setTargetIntakeDate(e.target.value)}
              className="mt-1 block rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-normal text-[var(--ink)]"
            />
          </label>
          <button
            type="button"
            onClick={downloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-warm)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download checklist
          </button>
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Calendar reminders (.ics)
          </button>
        </div>
      </div>

      {/* Timeline */}
      <ol className="space-y-5">
        {ROADMAP_STAGES.map((stage) => {
          const stageDone = stage.tasks.filter((t) => checkedSet.has(t.id)).length;
          return (
            <li key={stage.id} className="surface-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full bg-[var(--mint-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--mint-ink)]">
                    {stage.timeframeLabel}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[var(--ink)]">
                    {stage.title}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">{stage.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-warm)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-muted)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {stageDone}/{stage.tasks.length}
                </span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {stage.tasks.map((task) => {
                  const checked = checkedSet.has(task.id);
                  return (
                    <li key={task.id}>
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] p-3 transition hover:bg-[var(--surface-warm)]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTask(task.id)}
                          className="mt-0.5 h-4 w-4 accent-[var(--mint-solid)]"
                        />
                        <span
                          className={`text-sm leading-relaxed ${
                            checked
                              ? "text-[var(--ink-muted)] line-through "
                              : "text-[var(--ink)] "
                          }`}
                        >
                          {task.text}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
