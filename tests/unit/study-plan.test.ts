import { describe, expect, it } from "vitest";
import { buildStudyPlanIcs, generateStudyPlan } from "@/lib/study-plan";

describe("Study Plan Generator", () => {
  it("generates exact week counts for 4, 8, and 12 weeks", () => {
    for (const weeks of [4, 8, 12] as const) {
      const plan = generateStudyPlan({
        weeks,
        targetScore: 320,
        currentScore: 305,
        hoursPerDay: 2,
      });
      expect(plan.schedule.length).toBe(weeks);
      expect(plan.totalHours).toBe(weeks * 12);
      expect(plan.scoreGap).toBe(15);
    }
  });

  it("warns when score gap is aggressive for 4 weeks", () => {
    const plan = generateStudyPlan({
      weeks: 4,
      targetScore: 330,
      currentScore: 300,
      hoursPerDay: 3,
    });
    expect(plan.paceWarning).toContain("ambitious");
  });

  it("computes backward start dates from testDateIso and exports valid ICS", () => {
    const plan = generateStudyPlan({
      weeks: 4,
      targetScore: 320,
      hoursPerDay: 2,
      testDateIso: "2027-02-01",
    });
    expect(plan.schedule[0]?.startDateIso).toBe("2027-01-04");
    const ics = buildStudyPlanIcs(plan);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(4);
  });
});
