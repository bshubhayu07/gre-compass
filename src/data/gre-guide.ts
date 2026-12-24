export const GRE_DATA_VERIFIED_AT = "2026-12-24";

export interface GreSectionInfo {
  id: string;
  name: string;
  shortName: string;
  order: string;
  sections: number;
  questions: string;
  durationMinutes: number;
  scoreScale: string;
  increment: string;
  questionTypes: string[];
  plainSummary: string;
  tipForBeginners: string;
  sourceUrl: string;
}

export const GRE_GENERAL_OVERVIEW = {
  totalDuration: "1 hour 58 minutes (no scheduled breaks)",
  totalScoreRange: "260–340 (Verbal + Quant combined) + AWA 0.0–6.0",
  feeUsd: 249,
  feeIndiaApproxNote:
    "US $249 base fee (approx. ₹22,000–₹26,000+ depending on exchange rate, bank forex markup, and taxes). Same fee for Test Center and At-Home.",
  freeScoreReports: 4,
  additionalScoreReportUsd: 40,
  rescheduleFeeUsd: 55,
  scoreReinstatementUsd: 50,
  awaScoreReviewUsd: 60,
  scoreValidityYears: 5,
  retakeWaitDays: 21,
  maxAttemptsPerYear: 5,
  sourceUrl: "https://www.ets.org/gre/test-takers/general-test/about.html",
  feesSourceUrl: "https://www.ets.org/gre/test-takers/general-test/register/fees.html",
  lastVerifiedAt: GRE_DATA_VERIFIED_AT,
};

export const GRE_SECTIONS: GreSectionInfo[] = [
  {
    id: "awa",
    name: "Analytical Writing (AWA)",
    shortName: "AWA",
    order: "Always 1st",
    sections: 1,
    questions: "1 essay task (Analyze an Issue)",
    durationMinutes: 30,
    scoreScale: "0 – 6",
    increment: "0.5 points",
    questionTypes: [
      "Analyze an Issue: write a clear, reasoned argument responding to a short prompt on a general-interest topic.",
    ],
    plainSummary:
      "Tests whether you can think critically and organize an argument clearly in plain, structured English. There is no single 'right' side — graders care about reasoning, examples, and clarity.",
    tipForBeginners:
      "Spend 4 minutes outlining, 22 minutes writing 4–5 focused paragraphs with concrete examples, and 4 minutes proofreading.",
    sourceUrl:
      "https://www.ets.org/gre/test-takers/general-test/prepare/content/analytical-writing.html",
  },
  {
    id: "verbal",
    name: "Verbal Reasoning",
    shortName: "Verbal",
    order: "Sections 2–5 (adaptive)",
    sections: 2,
    questions: "27 questions total (12 + 15)",
    durationMinutes: 41,
    scoreScale: "130 – 170",
    increment: "1 point",
    questionTypes: [
      "Reading Comprehension: short and long academic passages testing main idea, tone, inference, and logic.",
      "Text Completion: fill 1, 2, or 3 blanks in a sentence using context clues.",
      "Sentence Equivalence: pick 2 answer choices that give a sentence the same overall meaning.",
    ],
    plainSummary:
      "Measures how well you analyze written arguments, spot logical shifts, and understand academic vocabulary in context. Section 2 adapts in difficulty based on Section 1.",
    tipForBeginners:
      "Do not memorize obscure words in isolation — practice spotting contrast/support words (however, although, therefore) first.",
    sourceUrl:
      "https://www.ets.org/gre/test-takers/general-test/prepare/content/verbal-reasoning.html",
  },
  {
    id: "quant",
    name: "Quantitative Reasoning",
    shortName: "Quant",
    order: "Sections 2–5 (adaptive)",
    sections: 2,
    questions: "27 questions total (12 + 15)",
    durationMinutes: 47,
    scoreScale: "130 – 170",
    increment: "1 point",
    questionTypes: [
      "Quantitative Comparison: compare Quantity A and Quantity B to see which is larger, equal, or indeterminable.",
      "Multiple-Choice (single answer or select-one-or-more).",
      "Numeric Entry: type an exact number or fraction directly into a box.",
    ],
    plainSummary:
      "Covers high-school level Arithmetic, Algebra, Geometry, and Data Analysis — no calculus or trigonometry. A basic on-screen calculator is built in, and Section 2 adapts to your Section 1 performance.",
    tipForBeginners:
      "Most Indian engineering students find the math syllabus familiar, so focus on pacing, careful reading, and Quantitative Comparison traps.",
    sourceUrl:
      "https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html",
  },
];

export const GRE_IN_5_MINUTES = [
  {
    step: 1,
    title: "What is the GRE?",
    body: "A computer-based standardized exam run by ETS, accepted by thousands of Master's and PhD programs worldwide. Many universities now treat it as optional or test-blind — always check your exact program page first.",
  },
  {
    step: 2,
    title: "How long & how is it scored?",
    body: "1 hour 58 minutes total with no breaks. You get Verbal (130–170), Quant (130–170) — often quoted together as 260–340 — plus Analytical Writing (0–6 in 0.5 steps). There is zero negative marking.",
  },
  {
    step: 3,
    title: "Where do you take it?",
    body: "Either at an authorized ETS/Prometric test center in major Indian cities or online via the GRE General Test at Home (with a live human proctor, private room, and stable webcam/internet).",
  },
  {
    step: 4,
    title: "What does it cost & what ID do I need?",
    body: "US $249 base fee (same for center and home), which includes 4 free score reports on test day. In India, you MUST bring a valid, original passport whose name matches your ETS account letter-for-letter.",
  },
  {
    step: 5,
    title: "How long do scores last & can I retake?",
    body: "Scores stay valid for 5 years. You can retake the exam once every 21 days (up to 5 times in any rolling 12-month period) and use ScoreSelect® to send only your best test date to universities.",
  },
];

export const GRE_REGISTRATION_STEPS = [
  {
    title: "Check your passport first",
    detail:
      "For test takers in India, a valid original passport is required as primary ID. Verify the expiry date and spelling of your first, middle, and last name before creating an account.",
  },
  {
    title: "Confirm if your target programs need the GRE",
    detail:
      "Use the Program Explorer or official department admissions pages. Several MS programs are GRE-optional or do not accept scores at all.",
  },
  {
    title: "Create your ETS GRE account",
    detail:
      "Sign up at ets.org/gre using the exact name shown on your passport. Even a tiny mismatch can block you on test day without a refund.",
  },
  {
    title: "Choose format, city, and date",
    detail:
      "Select Test Center (Prometric) or At-Home testing. Pick a slot at least 6–8 weeks before your earliest university deadline so official scores arrive on time.",
  },
  {
    title: "Pay the fee & save confirmation",
    detail:
      "Pay US $249 with an internationally enabled debit/credit card (note bank forex markup and taxes may apply). Save your confirmation email and test-day checklist.",
  },
  {
    title: "Pick 4 free score recipients on test day",
    detail:
      "Right after seeing your unofficial Verbal and Quant scores, you can send reports to up to 4 universities for free. Additional reports later cost US $40 per recipient.",
  },
];

export const GRE_FORMAT_COMPARISON = [
  {
    aspect: "Environment",
    center: "Authorized test center (quiet booth, managed computer)",
    home: "Your own private, quiet room on Windows/Mac laptop",
  },
  {
    aspect: "Check-in & Scratch Paper",
    center: "Passport check + center provides scratch paper & pencils",
    home: "Live remote proctor room scan + small whiteboard/erasable sheet only",
  },
  {
    aspect: "Reliability Risk",
    center: "Low — power backup and center internet handled",
    home: "Higher — internet drop or background noise can pause/cancel session",
  },
  {
    aspect: "Cost & Score Acceptance",
    center: "US $249 — accepted everywhere GRE is accepted",
    home: "US $249 — widely accepted (verify a few niche programs first)",
  },
  {
    aspect: "Availability",
    center: "Fixed slots in major cities; book early in peak season (Aug–Nov)",
    home: "Available around the clock, 7 days a week",
  },
];

export interface GlossaryItem {
  term: string;
  definition: string;
  category: "GRE" | "Admissions" | "Finance";
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: "AWA (Analytical Writing Assessment)",
    definition:
      "The first section of the GRE General Test: one 30-minute 'Analyze an Issue' essay scored from 0 to 6 in 0.5-point increments.",
    category: "GRE",
  },
  {
    term: "Section-Level Adaptive",
    definition:
      "The GRE Verbal and Quant sections adapt between sections (not question-by-question): how you do in Section 1 sets the difficulty of Section 2.",
    category: "GRE",
  },
  {
    term: "ScoreSelect®",
    definition:
      "ETS's score-choice feature that lets you send only your Most Recent, Any specific, or All valid test dates from the last 5 years.",
    category: "GRE",
  },
  {
    term: "ASR (Additional Score Report)",
    definition:
      "An official GRE score report ordered after test day (beyond the 4 free recipients selected on test day). Currently US $40 per institution.",
    category: "GRE",
  },
  {
    term: "GRE Optional / Test-Blind",
    definition:
      "Optional means you may submit a GRE score if it helps, with no penalty for omitting it. Test-blind (Not Accepted) means scores are not reviewed even if sent.",
    category: "Admissions",
  },
  {
    term: "CGPA & 4.0 Scale",
    definition:
      "Indian universities usually grade on a 10-point CGPA or percentage scale, while US universities use a 4.0 GPA scale. Credential evaluators use institution-specific conversions.",
    category: "Admissions",
  },
  {
    term: "SOP (Statement of Purpose)",
    definition:
      "A 1–2 page personal essay explaining your academic background, projects, career goals, and why a specific graduate program fits you.",
    category: "Admissions",
  },
  {
    term: "LOR (Letter of Recommendation)",
    definition:
      "A confidential reference letter (usually 2–3 required) written by professors or supervisors who know your academic or technical work well.",
    category: "Admissions",
  },
  {
    term: "I-20 / CAS / LOA",
    definition:
      "Official immigration sponsorship documents issued after admission and financial proof: I-20 (USA F-1), CAS (UK Student Route), LOA (Canada Study Permit).",
    category: "Admissions",
  },
  {
    term: "Rolling Admissions",
    definition:
      "Applications are reviewed as they arrive rather than after a single final deadline. Applying early improves seat and scholarship odds.",
    category: "Admissions",
  },
  {
    term: "Moratorium Period",
    definition:
      "The repayment holiday on an education loan — typically your full course duration plus 6 to 12 months grace period before full EMIs begin.",
    category: "Finance",
  },
  {
    term: "Collateral (Secured vs Unsecured)",
    definition:
      "An asset (like property or a fixed deposit) pledged to back a loan. Secured loans usually carry lower interest rates than collateral-free (unsecured) loans.",
    category: "Finance",
  },
  {
    term: "Simple Interest vs Compounded",
    definition:
      "During moratorium, many Indian banks charge simple interest on disbursed amounts. If unpaid, it is typically added to the principal when EMIs start.",
    category: "Finance",
  },
  {
    term: "RA / TA / GA Assistantship",
    definition:
      "Research, Teaching, or Graduate Assistantships that pay a monthly stipend and sometimes waive part or all of graduate tuition.",
    category: "Finance",
  },
  {
    term: "Co-applicant / Co-signer",
    definition:
      "A parent, guardian, or eligible sponsor who signs the loan with you and shares repayment responsibility; required by most Indian lenders.",
    category: "Finance",
  },
];

export const GRE_FAQ = [
  {
    q: "Is the GRE mandatory for MS programs in 2026–2027?",
    a: "No. Policies vary by department — many US CS/Engineering programs are GRE optional or not accepted, while several top programs still strongly recommend or require it. UK, Germany, Australia, and Ireland rarely require the GRE except for select economics, finance, or quantitative tracks.",
  },
  {
    q: "Is there negative marking on the GRE?",
    a: "No. You never lose points for guessing. Always select an answer for every question before time runs out in a section.",
  },
  {
    q: "How does the new shorter GRE compare to the old 3h 45m GRE?",
    a: "The current ETS short format takes 1 hour 58 minutes with no scheduled breaks and just one essay (Analyze an Issue). Scoring scales (130–170 Verbal, 130–170 Quant, 0–6 AWA) remain identical.",
  },
  {
    q: "Can I use Aadhaar or PAN card at the test center in India?",
    a: "No. ETS strictly requires a valid, original passport for test takers in India. Bring your physical passport — photocopies or digital copies are rejected.",
  },
  {
    q: "When should I take the GRE for Fall intake?",
    a: "Ideally between July and October of the year before you start (about 10–12 months before joining). That leaves buffer room for a retake (21-day wait) before December–January priority deadlines.",
  },
  {
    q: "How do ETS testing accommodations work?",
    a: "ETS offers accommodations (extended time, breaks, assistive software) for documented disabilities or health-related needs at no extra fee. Apply through your ETS account BEFORE booking a test date — review typically takes 4–6 weeks.",
  },
];

export const GRE_ACCOMMODATIONS_INFO = {
  summary:
    "ETS provides reasonable testing accommodations (such as extended time, extra breaks, screen magnification, or alternate formats) for test takers with documented disabilities or health-related needs — at no additional fee.",
  rules: [
    "Submit your request BEFORE scheduling a standard test appointment (accommodations cannot be added retroactively).",
    "Upload supporting medical/educational documentation via your ETS account under 'GRE Accommodation Status/New Request'.",
    "Plan ahead: ETS documentation review typically takes 4 to 6 weeks.",
  ],
  sourceUrl:
    "https://www.ets.org/gre/test-takers/general-test/register/disability-accommodations.html",
};

export const GRE_RULES_SUMMARY = [
  { label: "Score Validity", value: "5 years from your test date" },
  {
    label: "Retake Waiting Period",
    value: "21 days between attempts (even if canceled)",
  },
  {
    label: "Annual Attempt Limit",
    value: "Up to 5 times in any rolling 12-month period",
  },
  { label: "Canceled Score Reinstatement", value: "Within 60 days for US $50" },
  { label: "Official Scores Available", value: "Typically 8–10 days after test date" },
  { label: "ID Required in India", value: "Valid, original physical passport only" },
];
