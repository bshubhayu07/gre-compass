export interface ScholarshipCategory {
  id: string;
  title: string;
  type: "Scholarship" | "Assistantship" | "Country Award";
  typicalCoverage: string;
  whoQualifies: string;
  examples: string[];
  howToFind: string;
  sourceUrl: string;
}

export const SCHOLARSHIP_CATEGORIES: ScholarshipCategory[] = [
  {
    id: "merit",
    title: "University Merit Scholarships",
    type: "Scholarship",
    typicalCoverage: "10%–50% tuition waiver (occasionally full)",
    whoQualifies:
      "Strong academic GPA, high GRE (if submitted), standout projects, leadership, or early-round applications.",
    examples: [
      "Departmental Dean's Fellowships & Entry Scholarships",
      "Automatic merit waivers evaluated during admissions",
    ],
    howToFind:
      "Check each department's 'Funding & Financial Aid' page before applying — many require applying by the priority deadline (often Dec–Jan).",
    sourceUrl: "https://educationusa.state.gov/find-financial-aid",
  },
  {
    id: "ra-ta-ga",
    title: "Assistantships (RA / TA / GA)",
    type: "Assistantship",
    typicalCoverage: "Monthly stipend + partial or full tuition remission",
    whoQualifies:
      "MS/PhD students with strong coding, research, lab, or teaching skills. More common for thesis-track and PhD students than coursework-only MS.",
    examples: [
      "Research Assistant (RA) funded by a professor's grant",
      "Teaching Assistant (TA) helping run labs/grading",
      "Graduate Assistant (GA) in campus labs or administration",
    ],
    howToFind:
      "Email faculty whose research matches yours AFTER admission (or cite their labs in your SOP). Apply on campus job portals during Orientation.",
    sourceUrl:
      "https://www.gradschools.com/get-informed/surviving-graduate-school/paying-grad-school",
  },
  {
    id: "country-india",
    title: "Major Country & India-Focused Awards",
    type: "Country Award",
    typicalCoverage: "Varies from partial grants to full tuition + living stipend",
    whoQualifies:
      "Highly competitive national fellowships looking for leadership, public impact, academic excellence, or specific study fields.",
    examples: [
      "Fulbright-Nehru Master's Fellowships (USA)",
      "Commonwealth & Chevening Scholarships (UK)",
      "DAAD Study Scholarships (Germany)",
      "Inlaks Shivdasani & JN Tata Endowment (India-based trusts)",
      "Government of Ireland International Education Scholarship",
      "Australia Awards / Destination Australia (select programs)",
    ],
    howToFind:
      "Deadlines often close 6–12 months before intake — start checking eligibility the summer before your final undergrad year.",
    sourceUrl: "https://www.daad.de/en/studying-in-germany/scholarships/",
  },
  {
    id: "external-trusts",
    title: "Indian Trusts & Need-Based Grants",
    type: "Scholarship",
    typicalCoverage: "₹1L–₹10L grants or low-interest loan scholarships",
    whoQualifies:
      "Indian citizens holding confirmed admission offers from accredited international universities; many evaluate family income alongside merit.",
    examples: [
      "J.N. Tata Endowment Loan Scholarship",
      "K.C. Mahindra Scholarship for Post-Graduate Studies Abroad",
      "Narotam Sekhsaria Foundation Scholarship",
    ],
    howToFind:
      "Apply immediately after receiving at least one admit letter (usually March–May for Fall intakes). Always confirm criteria on the foundation's official site.",
    sourceUrl: "https://jntataendowment.org/",
  },
];

export const SCHOLARSHIP_TIPS = [
  "Never pay a third-party website to 'guarantee' a scholarship — legitimate fellowships never charge application commissions.",
  "Apply by Priority Deadlines: many universities exhaust 70%+ of merit aid budgets in Round 1.",
  "Stack smartly: combine a small tuition waiver with an Indian education loan so your total borrowed principal drops sharply.",
  "Watch the fine print: check whether a scholarship renews for Year 2 (often tied to maintaining a minimum GPA).",
];
