import type { Metadata } from "next";
import { RoadmapClient } from "@/components/RoadmapClient";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/roadmap",
  title: "12-Month Application Roadmap",
  description:
    "Step-by-step timeline from 12 months before intake to your student visa: GRE, IELTS/TOEFL, shortlisting, SOP/LORs, applications, loans, and downloadable reminders.",
});

export default function RoadmapPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          12-Month Application Roadmap
        </h1>
        <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
          Follow this milestone checklist from passport check to visa interview. Check
          items off privately in your browser, download your list, or export deadline
          reminders to your calendar app.
        </p>
      </div>

      <RoadmapClient />

      <DisclaimerBanner text="Timelines are typical for Fall (August/September) intakes. Spring (January) and Australian (February/July) intakes shift deadlines by 4–6 months — verify exact dates on official portals." />
    </div>
  );
}
