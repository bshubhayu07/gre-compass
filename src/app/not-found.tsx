import Link from "next/link";
import { BrandIcon } from "@/components/BrandLogo";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <BrandIcon className="h-16 w-16" />
      <p
        style={{ color: "var(--marigold-ink)", backgroundColor: "var(--marigold-tint)" }}
        className="mt-6 rounded-full px-3 py-1 text-xs font-bold"
      >
        Page 404
      </p>
      <h1
        style={{ color: "var(--ink)" }}
        className="mt-4 font-display text-3xl font-extrabold sm:text-4xl"
      >
        Looks like this page drifted off the map.
      </h1>
      <p
        style={{ color: "var(--ink-muted)" }}
        className="mt-3 text-sm leading-relaxed sm:text-base"
      >
        Let&apos;s point you back in the right direction — choose a starting point below.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--on-primary)",
          }}
          className="rounded-full px-5 py-2.5 text-sm font-bold transition hover:scale-[1.02]"
        >
          Back to home
        </Link>
        <Link
          href="/recommender"
          style={{
            backgroundColor: "var(--sky-tint)",
            color: "var(--sky-ink)",
            borderColor: "var(--sky-border)",
          }}
          className="rounded-full border px-5 py-2.5 text-sm font-bold"
        >
          Find universities
        </Link>
        <Link
          href="/loans"
          style={{
            backgroundColor: "var(--marigold-tint)",
            color: "var(--marigold-ink)",
            borderColor: "var(--marigold-border)",
          }}
          className="rounded-full border px-5 py-2.5 text-sm font-bold"
        >
          Loan calculator
        </Link>
      </div>
    </div>
  );
}
