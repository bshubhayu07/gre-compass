export type StudyPlanWeeks = 4 | 8 | 12;

export interface StudyPlanInput {
  weeks: StudyPlanWeeks;
  targetScore: number; // 260-340
  currentScore?: number | null; // optional diagnostic 260-340
  hoursPerDay: number; // 1-8
  testDateIso?: string | null; // YYYY-MM-DD optional
  quantPriority?: "BALANCED" | "QUANT_FOCUS" | "VERBAL_FOCUS";
}

export interface StudyWeek {
  week: number;
  startDateIso: string | null;
  phase: "Foundations" | "Core Practice" | "Timed Drills" | "Mock Exams & Review";
  hoursTarget: number;
  focusTitle: string;
  quantTasks: string[];
  verbalTasks: string[];
  awaTasks: string[];
  milestone: string;
}

export interface StudyPlanResult {
  weeks: StudyPlanWeeks;
  totalHours: number;
  scoreGap: number | null;
  intensityLabel: string;
  paceWarning: string | null;
  schedule: StudyWeek[];
}

const QUANT_TOPICS = [
  "Arithmetic: integers, fractions, percentages, ratios & rates",
  "Algebra: linear & quadratic equations, inequalities, functions",
  "Word problems: rate-time-distance, work, mixtures & interest",
  "Geometry: lines, angles, triangles, circles, polygons & 3D solids",
  "Coordinate geometry: slopes, intercepts, parabolas & graphing",
  "Data Interpretation: tables, bar/line/pie charts & percent change",
  "Probability, combinatorics (permutations/combinations) & Venn sets",
  "Statistics: mean, median, SD, normal distribution & quartiles",
  "Quantitative Comparison strategies & numeric entry accuracy drills",
  "Mixed timed Quant sets (12 Q / 18 min and 15 Q / 23 min)",
  "Error-log deep dive: careless mistakes vs concept gaps",
  "Final Quant timing calibration & formula sheet review",
];

const VERBAL_TOPICS = [
  "High-frequency vocabulary deck (Set 1–3) + root words",
  "Text Completion: 1-blank contrast & support clue spotting",
  "Sentence Equivalence: synonym-pair elimination drills",
  "Reading Comprehension: main idea, tone & author purpose",
  "Text Completion: 2- and 3-blank multi-shift logic",
  "Reading Comprehension: inference, detail & strengthen/weaken",
  "High-frequency vocabulary deck (Set 4–6) + spaced review",
  "Mixed timed Verbal sets (12 Q / 18 min and 15 Q / 23 min)",
  "Critical Reasoning passages: assumptions & logical flaws",
  "Speed & accuracy drills on long passages",
  "Error-log deep dive: trap choices & extreme wording",
  "Final Verbal stamina review & vocabulary consolidation",
];

function addDaysIso(baseIso: string, days: number): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(baseIso)) return null;
  const d = new Date(`${baseIso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function generateStudyPlan(input: StudyPlanInput): StudyPlanResult {
  const weeks = input.weeks;
  const hoursPerDay = Math.min(8, Math.max(0.5, input.hoursPerDay));
  // Assume 6 study days + 1 light review/rest day per week
  const hoursPerWeek = Math.round(hoursPerDay * 6 * 10) / 10;
  const totalHours = Math.round(hoursPerWeek * weeks);
  const targetScore = Math.min(340, Math.max(260, Math.round(input.targetScore)));
  const currentScore =
    input.currentScore !== undefined && input.currentScore !== null
      ? Math.min(340, Math.max(260, Math.round(input.currentScore)))
      : null;
  const scoreGap = currentScore !== null ? targetScore - currentScore : null;
  const priority = input.quantPriority ?? "BALANCED";

  let intensityLabel = "Steady pace";
  if (hoursPerDay >= 4) intensityLabel = "Intensive pace";
  else if (hoursPerDay <= 1.5) intensityLabel = "Light / working-professional pace";

  let paceWarning: string | null = null;
  if (scoreGap !== null && scoreGap >= 20 && weeks === 4) {
    paceWarning = `Jumping ${scoreGap} points in 4 weeks is ambitious. Consider an 8- or 12-week window or verify whether your target programs accept optional/no GRE.`;
  } else if (scoreGap !== null && scoreGap > 30 && weeks === 8) {
    paceWarning = `A ${scoreGap}-point improvement usually needs extra practice cycles; build in a second diagnostic mock by Week 4 to track progress.`;
  } else if (scoreGap !== null && scoreGap <= 0) {
    paceWarning = `Your diagnostic (${currentScore}) already meets or exceeds your target (${targetScore}). Focus on consistency, timed mocks, and Analytical Writing.`;
  }

  // Compute start date counting backwards from test date if provided
  let planStartIso: string | null = null;
  if (input.testDateIso) {
    planStartIso = addDaysIso(input.testDateIso, -weeks * 7);
  }

  const schedule: StudyWeek[] = [];

  for (let w = 1; w <= weeks; w++) {
    const progress = w / weeks;
    let phase: StudyWeek["phase"];
    let focusTitle: string;
    if (progress <= 0.3) {
      phase = "Foundations";
      focusTitle = "Concept building & diagnostic baseline";
    } else if (progress <= 0.65) {
      phase = "Core Practice";
      focusTitle = "Topic mastery & accuracy drills";
    } else if (progress <= 0.85) {
      phase = "Timed Drills";
      focusTitle = "Section-level timing & error-log repair";
    } else {
      phase = "Mock Exams & Review";
      focusTitle = "Full-length mocks & test-day readiness";
    }

    // Spread the 12 core topics proportionally across 4, 8, or 12 weeks
    const qIdxStart = Math.floor(((w - 1) / weeks) * QUANT_TOPICS.length);
    const qIdxEnd = Math.max(
      qIdxStart + 1,
      Math.floor((w / weeks) * QUANT_TOPICS.length),
    );
    const quantTopics = QUANT_TOPICS.slice(qIdxStart, qIdxEnd);

    const vIdxStart = Math.floor(((w - 1) / weeks) * VERBAL_TOPICS.length);
    const vIdxEnd = Math.max(
      vIdxStart + 1,
      Math.floor((w / weeks) * VERBAL_TOPICS.length),
    );
    const verbalTopics = VERBAL_TOPICS.slice(vIdxStart, vIdxEnd);

    const splitNote =
      priority === "QUANT_FOCUS"
        ? "(~60% of study block)"
        : priority === "VERBAL_FOCUS"
          ? "(~40% of study block)"
          : "(~50% of study block)";
    const vSplitNote =
      priority === "VERBAL_FOCUS"
        ? "(~60% of study block)"
        : priority === "QUANT_FOCUS"
          ? "(~40% of study block)"
          : "(~50% of study block)";

    const quantTasks = quantTopics.map((t) => `${t} ${splitNote}`);
    const verbalTasks = verbalTopics.map((t) => `${t} ${vSplitNote}`);

    const awaTasks =
      w === 1
        ? ["Read ETS Issue Task scoring guide & 2 sample 5–6 essays"]
        : phase === "Mock Exams & Review"
          ? ["Write 1 timed 30-min Issue essay before each mock exam"]
          : w % 2 === 0
            ? ["Outline 2 Analyze an Issue prompts (10 min each) + write 1 timed essay"]
            : ["Review transition phrasing & concrete evidence examples for Issue Task"];

    let milestone: string;
    if (w === 1) {
      milestone =
        "Take official ETS POWERPREP Untimed/Timed diagnostic to record baseline.";
    } else if (w === weeks) {
      milestone =
        "Complete final ETS mock 4–5 days before exam, verify passport details, rest day before test.";
    } else if (phase === "Mock Exams & Review") {
      milestone = "Take 1 full-length timed mock (1h 58m) and log every miss.";
    } else if (w === Math.ceil(weeks / 2)) {
      milestone = `Mid-point check: aim to close at least half the gap toward ${targetScore}.`;
    } else {
      milestone = "Review weekly error log and re-solve missed problems without hints.";
    }

    schedule.push({
      week: w,
      startDateIso: planStartIso ? addDaysIso(planStartIso, (w - 1) * 7) : null,
      phase,
      hoursTarget: hoursPerWeek,
      focusTitle,
      quantTasks,
      verbalTasks,
      awaTasks,
      milestone,
    });
  }

  return {
    weeks,
    totalHours,
    scoreGap,
    intensityLabel,
    paceWarning,
    schedule,
  };
}

export function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildStudyPlanIcs(plan: StudyPlanResult): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GRE Compass//Study Plan//EN",
    "CALSCALE:GREGORIAN",
  ];
  const fallbackStart = new Date();

  for (const w of plan.schedule) {
    const startDate = w.startDateIso
      ? new Date(`${w.startDateIso}T09:00:00Z`)
      : new Date(fallbackStart.getTime() + (w.week - 1) * 7 * 86_400_000);
    const y = startDate.getUTCFullYear();
    const m = String(startDate.getUTCMonth() + 1).padStart(2, "0");
    const d = String(startDate.getUTCDate()).padStart(2, "0");
    const dtStart = `${y}${m}${d}`;

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:gre-compass-week-${w.week}@grecompass.local`);
    lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
    lines.push(
      `SUMMARY:${escapeIcsText(`GRE Week ${w.week}: ${w.phase} (${w.hoursTarget} hrs)`)}`,
    );
    lines.push(
      `DESCRIPTION:${escapeIcsText(
        `Milestone: ${w.milestone}\nQuant: ${w.quantTasks[0] ?? ""}\nVerbal: ${w.verbalTasks[0] ?? ""}`,
      )}`,
    );
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
