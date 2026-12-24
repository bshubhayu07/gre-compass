import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { safeJsonParseArray } from "@/lib/security";
import { LoansClient } from "@/components/LoansClient";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { PillarBadge } from "@/components/ui/DeskPrimitives";
import { LoanDoodle } from "@/components/ui/DeskIllustrations";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Education Loans & EMI Calculator",
  description:
    "Compare public-sector Indian banks, private NBFCs, and international no-collateral lenders, calculate moratorium + EMIs, and estimate total cost of study abroad.",
};

export default async function LoansPage() {
  const rows = await prisma.loanProvider.findMany({
    orderBy: [{ interestRateMinPct: "asc" }, { name: "asc" }],
  });

  const providers = rows.map((r) => ({
    ...r,
    documents: safeJsonParseArray(r.documentsJson),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Warm Marigold Banner Header */}
      <div
        style={{
          backgroundColor: "var(--marigold-block)",
          borderColor: "var(--marigold-border)",
          boxShadow: "var(--shadow-soft)",
        }}
        className="flex flex-col justify-between gap-6 rounded-[28px] border-[1.5px] p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div className="space-y-3">
          <PillarBadge tone="marigold">Loans &amp; funding</PillarBadge>
          <h1
            style={{ color: "var(--ink)" }}
            className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            Education loans &amp; EMI planner
          </h1>
          <p
            style={{ color: "var(--marigold-ink)" }}
            className="max-w-[60ch] text-sm leading-relaxed sm:text-base"
          >
            Understand interest rates, collateral, and moratorium EMIs in plain English —
            then compare {providers.length} verified loan options side by side.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <LoanDoodle className="h-16 w-24" />
          <Link
            href="/scholarships"
            style={{
              backgroundColor: "var(--surface)",
              color: "var(--ink)",
              borderColor: "var(--border-strong)",
            }}
            className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-4 py-2 text-xs font-bold transition hover:scale-[1.02]"
          >
            Scholarships &amp; assistantships
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <DisclaimerBanner text="Informational only — not financial advice. Interest rates, fees, and FX rates change frequently; always verify your final terms directly with the lender." />

      <LoansClient providers={providers} />
    </div>
  );
}
