export interface RoadmapStage {
  id: string;
  timeframeLabel: string;
  monthsBeforeIntake: number;
  title: string;
  summary: string;
  tasks: { id: string; text: string; tip?: string }[];
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: "stage-12",
    timeframeLabel: "10–12 Months Before",
    monthsBeforeIntake: 12,
    title: "Research, Budget & Passport Check",
    summary:
      "Clarify your target field, preferred countries, rough budget, and verify whether your programs even require the GRE.",
    tasks: [
      {
        id: "t1",
        text: "Check passport validity (ensure it stays valid at least 6 months past graduation if possible).",
      },
      {
        id: "t2",
        text: "Shortlist 2–3 target countries and check average annual tuition + living costs.",
      },
      {
        id: "t3",
        text: "Verify GRE policy (Required / Optional / Not Accepted) on official department pages.",
      },
      {
        id: "t4",
        text: "Take an official ETS POWERPREP diagnostic test to establish your baseline score.",
      },
    ],
  },
  {
    id: "stage-9",
    timeframeLabel: "8–10 Months Before",
    monthsBeforeIntake: 9,
    title: "GRE & English Test Prep",
    summary:
      "Book your GRE and IELTS/TOEFL dates early so you have a 21-day buffer in case you want to retake.",
    tasks: [
      {
        id: "t5",
        text: "Generate and follow an 8- or 12-week GRE study plan (if taking the GRE).",
      },
      {
        id: "t6",
        text: "Book your GRE Test Center or At-Home slot (remember: exact passport name!).",
      },
      {
        id: "t7",
        text: "Take the GRE; use your 4 free score reports on test day wisely.",
      },
      {
        id: "t8",
        text: "Schedule and complete IELTS or TOEFL iBT (check minimum band/section requirements).",
      },
    ],
  },
  {
    id: "stage-7",
    timeframeLabel: "6–8 Months Before",
    monthsBeforeIntake: 7,
    title: "Final University Shortlist & LORs",
    summary:
      "Build a balanced mix of Ambitious, Target, and Safe programs, and ask recommenders well ahead of deadlines.",
    tasks: [
      {
        id: "t9",
        text: "Use the Recommender to finalize 8–10 programs (e.g., 3 Ambitious, 4 Target, 2–3 Safe).",
      },
      {
        id: "t10",
        text: "Approach 2–3 professors/managers for Letters of Recommendation (LORs) with your CV & project summary.",
      },
      {
        id: "t11",
        text: "Request official university transcripts / provisional degree certificate (and WES evaluation if required).",
      },
      {
        id: "t12",
        text: "Note major scholarship deadlines (Fulbright, DAAD, Chevening, etc. often close early!).",
      },
    ],
  },
  {
    id: "stage-5",
    timeframeLabel: "4–6 Months Before",
    monthsBeforeIntake: 5,
    title: "Draft SOP, Resume & Submit Applications",
    summary:
      "Tailor your Statement of Purpose for each program — specific professors, labs, and courses matter far more than generic praise.",
    tasks: [
      {
        id: "t13",
        text: "Draft and iterate your Statement of Purpose (SOP) with feedback from mentors or peers.",
      },
      {
        id: "t14",
        text: "Polish your 1-page academic/technical resume (quantify project outcomes).",
      },
      {
        id: "t15",
        text: "Order any Additional Score Reports (ASRs) for GRE/TOEFL/IELTS to reach before deadlines.",
      },
      {
        id: "t16",
        text: "Submit applications ahead of priority deadlines; confirm every LOR is uploaded.",
      },
    ],
  },
  {
    id: "stage-3",
    timeframeLabel: "2–4 Months Before",
    monthsBeforeIntake: 3,
    title: "Admits, Decisions & Education Loan",
    summary:
      "Compare offers on total net cost, curriculum, and ROI — then lock in financing and your seat deposit.",
    tasks: [
      {
        id: "t17",
        text: "Compare admission offers and any merit waivers using the Side-by-Side Compare tool.",
      },
      {
        id: "t18",
        text: "Apply to 2–3 education loan lenders (mix of public-sector bank + NBFC/international if needed).",
      },
      {
        id: "t19",
        text: "Collect collateral/co-applicant documents, sanction letter, and disburse proof of funds.",
      },
      {
        id: "t20",
        text: "Pay the enrollment deposit and request I-20 (USA), CAS (UK), or LOA (Canada).",
      },
    ],
  },
  {
    id: "stage-1",
    timeframeLabel: "0–2 Months Before",
    monthsBeforeIntake: 1,
    title: "Visa, Housing & Pre-Departure",
    summary:
      "Complete visa biometrics/interviews, health insurance, flight bookings, and forex preparation.",
    tasks: [
      {
        id: "t21",
        text: "File your visa application (e.g. DS-160 + SEVIS fee for USA F-1, Blocked Account for Germany).",
      },
      {
        id: "t22",
        text: "Attend visa biometrics / interview with original admits, transcripts, and loan sanction letter.",
      },
      {
        id: "t23",
        text: "Arrange student housing, health insurance, vaccinations, and forex card.",
      },
      {
        id: "t24",
        text: "Book flights and keep printed + cloud backups of all immigration and loan papers.",
      },
    ],
  },
];
