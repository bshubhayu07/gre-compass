import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/privacy",
  title: "Privacy Policy (Plain Language)",
  description:
    "GRE Compass collects no accounts, tracks no users, and never stores or logs your GRE scores, grades, or financial figures on any server.",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Zero login • Zero score storage
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          Written in plain English — no legal mazes. Here is exactly what happens to your
          information when you use GRE Compass.
        </p>
      </header>

      <section className="surface-card space-y-3 p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          1. We do not store or log your scores or finances
        </h2>
        <p>
          When you use the <strong>University Recommender</strong>, your browser sends
          your form answers via HTTPS <code>POST</code> to <code>/api/recommend</code>.
          The server validates your input with Zod, compares it in memory against public
          program records, sends back your grouped list with{" "}
          <code>Cache-Control: no-store</code>, and immediately discards the request.{" "}
          <strong>
            No GRE scores, GPA, work history, or budget figures are written to our
            database or application logs.
          </strong>
        </p>
        <p>
          The <strong>EMI Calculator</strong>, <strong>Total Cost Estimator</strong>,{" "}
          <strong>Study-Plan Generator</strong>, and <strong>Application Roadmap</strong>{" "}
          run entirely inside your own browser — those numbers never leave your device.
        </p>
      </section>

      <section className="surface-card space-y-3 p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          2. What stays in your browser (localStorage)
        </h2>
        <p>
          To let you pick up where you left off without creating an account, your browser
          stores only:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Theme preference (<code>gre-compass-theme</code>: System / Light / Dark)
          </li>
          <li>
            Saved shortlist program slugs (<code>gre-compass-shortlist</code>)
          </li>
          <li>
            Your roadmap checkboxes (<code>gre-compass-roadmap-checked</code>)
          </li>
          <li>
            Your study-plan settings (<code>gre-compass-study-plan</code>)
          </li>
        </ul>
        <p>You can clear all of these anytime by clearing your browser site data.</p>
      </section>

      <section className="surface-card space-y-3 p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          3. Shareable links
        </h2>
        <p>
          When you click <em>Copy shareable link</em> in the Recommender, your wizard
          inputs are placed inside the URL <strong>fragment</strong> (after{" "}
          <code>#state=</code>). Standard browsers do not send URL fragments to web
          servers during page loads — keeping your scores out of HTTP access logs. Only
          share that link with people you trust.
        </p>
      </section>

      <section className="surface-card space-y-3 p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-5 w-5 text-teal-700 dark:text-teal-400"
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. No ads, no third-party trackers, no cookies
          </h2>
        </div>
        <p>
          GRE Compass uses zero advertising scripts, zero third-party analytics trackers,
          and zero tracking cookies. External links to official ETS, university, or lender
          pages open in a new tab under their own privacy policies.
        </p>
        <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
          See also{" "}
          <Link href="/how-it-works" className="underline">
            How recommendations work
          </Link>{" "}
          and <code>SECURITY.md</code> in the repository.
        </p>
      </section>
    </div>
  );
}
