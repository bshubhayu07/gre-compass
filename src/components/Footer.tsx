import Link from "next/link";
import { BrandIcon } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "var(--surface-warm)",
        borderColor: "var(--border)",
      }}
      className="mt-20 border-t"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          style={{
            backgroundColor: "var(--marigold-tint)",
            borderColor: "var(--marigold-border)",
            color: "var(--marigold-ink)",
          }}
          className="mb-10 rounded-[20px] border-[1.5px] p-4 text-sm leading-relaxed"
        >
          <strong>Friendly reminder:</strong> Information is indicative and changes often.
          Always confirm with the official university, ETS, or lender website. Nothing
          here is admission prediction or financial advice.
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div
              style={{ color: "var(--ink)" }}
              className="flex items-center gap-2.5 font-display text-lg font-extrabold"
            >
              <BrandIcon className="h-8 w-8 shrink-0" />
              GRE Compass
            </div>
            <p
              style={{ color: "var(--ink-muted)" }}
              className="mt-3 text-sm leading-relaxed"
            >
              A free, warm, privacy-first guide for students from India planning the GRE,
              graduate school abroad, and education loans.
            </p>
          </div>

          <div>
            <h2 style={{ color: "var(--ink)" }} className="text-sm font-bold">
              Exam &amp; prep
            </h2>
            <ul style={{ color: "var(--ink-muted)" }} className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/gre-guide" className="hover:underline">
                  GRE General Test guide
                </Link>
              </li>
              <li>
                <Link href="/subjects" className="hover:underline">
                  Subject Tests &amp; fields
                </Link>
              </li>
              <li>
                <Link href="/study-plan" className="hover:underline">
                  Study-plan generator
                </Link>
              </li>
              <li>
                <Link href="/roadmap" className="hover:underline">
                  12-month roadmap
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={{ color: "var(--ink)" }} className="text-sm font-bold">
              Universities &amp; funding
            </h2>
            <ul style={{ color: "var(--ink-muted)" }} className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/recommender" className="hover:underline">
                  University recommender
                </Link>
              </li>
              <li>
                <Link href="/universities" className="hover:underline">
                  Program directory
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:underline">
                  Side-by-side compare
                </Link>
              </li>
              <li>
                <Link href="/loans" className="hover:underline">
                  Loans &amp; EMI calculator
                </Link>
              </li>
              <li>
                <Link href="/scholarships" className="hover:underline">
                  Scholarships &amp; assistantships
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={{ color: "var(--ink)" }} className="text-sm font-bold">
              Trust &amp; privacy
            </h2>
            <ul style={{ color: "var(--ink-muted)" }} className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/how-it-works" className="hover:underline">
                  How recommendations work
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:underline">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="hover:underline">
                  Accessibility statement
                </Link>
              </li>
              <li>
                <Link href="/credits" className="hover:underline">
                  Data sources &amp; credits
                </Link>
              </li>
              <li>
                <Link href="/brand" className="hover:underline">
                  Brand &amp; logo guidelines
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
          className="mt-10 flex flex-col items-start justify-between gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center"
        >
          <p>
            © {new Date().getFullYear()} GRE Compass. Open, transparent student guidance.
          </p>
          <p>Zero login. Scores and finances stay in your browser only.</p>
        </div>
      </div>
    </footer>
  );
}
