import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/accessibility",
  title: "Accessibility Statement",
  description:
    "GRE Compass accessibility practices targeting WCAG 2.1 AA compliance with keyboard support, skip links, high contrast, and semantic HTML.",
});

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Accessibility Statement
      </h1>
      <section className="surface-card space-y-3 p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        <p>
          GRE Compass aims to meet <strong>WCAG 2.1 Level AA</strong> guidelines across
          mobile and desktop viewports:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Keyboard navigation:</strong> Every interactive control, FAQ toggle,
            tooltip, wizard step, and theme toggle is reachable and usable with keyboard
            only, with visible focus rings.
          </li>
          <li>
            <strong>Skip link &amp; landmarks:</strong> Includes a &ldquo;Skip to
            content&rdquo; link, semantic <code>&lt;header&gt;</code>,{" "}
            <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, and{" "}
            <code>&lt;footer&gt;</code> landmarks.
          </li>
          <li>
            <strong>Contrast &amp; theming:</strong> High-contrast Light, Dark, and System
            themes avoid conveying meaning through color alone (status pills always carry
            readable text labels).
          </li>
          <li>
            <strong>Charts &amp; forms:</strong> SVG charts include descriptive{" "}
            <code>role=&quot;img&quot;</code> and <code>aria-label</code> attributes; all
            inputs are paired with explicit labels and error messages use{" "}
            <code>role=&quot;alert&quot;</code>.
          </li>
        </ul>
      </section>
    </div>
  );
}
