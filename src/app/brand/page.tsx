import type { Metadata } from "next";
import { Check, Download, X } from "lucide-react";
import { BrandIcon } from "@/components/BrandLogo";
import { PillarBadge } from "@/components/ui/PillarBadge";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/brand",
  title: "Brand & Logo Guidelines",
  description:
    "GRE Compass logo system (Northbound Compass): downloadable SVG variants, favicons, color codes, clear-space rules, minimum sizes, and usage guidelines.",
});

const PALETTE = [
  { name: "Espresso Ink", hex: "#1F1D1A", role: "Light-mode icon container & wordmark" },
  { name: "Night Cream", hex: "#F5F0E8", role: "Dark-mode icon container & wordmark" },
  { name: "Cerulean Sky", hex: "#69A5F5 / #1F62B5", role: "Upward cap/compass needle" },
  { name: "Forest Mint", hex: "#48BE90 / #1B7A57", role: "Open-book chevron fold" },
];

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const DOWNLOADS = [
  { label: "Icon (color)", file: `${basePath}/brand/icon-color.svg` },
  { label: "Icon (dark bg)", file: `${basePath}/brand/icon-dark.svg` },
  { label: "Icon (mono black)", file: `${basePath}/brand/icon-mono-black.svg` },
  { label: "Icon (mono white)", file: `${basePath}/brand/icon-mono-white.svg` },
  { label: "Horizontal (color)", file: `${basePath}/brand/logo-horizontal-color.svg` },
  { label: "Horizontal (dark bg)", file: `${basePath}/brand/logo-horizontal-dark.svg` },
  {
    label: "Horizontal (mono black)",
    file: `${basePath}/brand/logo-horizontal-mono-black.svg`,
  },
  {
    label: "Horizontal (mono white)",
    file: `${basePath}/brand/logo-horizontal-mono-white.svg`,
  },
  { label: "Stacked (color)", file: `${basePath}/brand/logo-stacked-color.svg` },
  { label: "Stacked (dark bg)", file: `${basePath}/brand/logo-stacked-dark.svg` },
  { label: "Wordmark (color)", file: `${basePath}/brand/wordmark-color.svg` },
  { label: "Wordmark (dark bg)", file: `${basePath}/brand/wordmark-dark.svg` },
];

export default function BrandPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3">
        <PillarBadge tone="mint">Brand System • Concept A</PillarBadge>
        <h1
          style={{ color: "var(--ink)" }}
          className="font-display text-3xl font-extrabold sm:text-4xl"
        >
          GRE Compass logo &amp; brand guidelines
        </h1>
        <p
          style={{ color: "var(--ink-muted)" }}
          className="max-w-[64ch] text-base leading-relaxed"
        >
          The <strong>Northbound Compass</strong> pairs an upward compass needle (echoing
          a subtle graduation cap silhouette) above an open-book fold. All exported SVGs
          use flat vector geometry with <strong>outlined Bricolage Grotesque</strong>{" "}
          paths so they render identically everywhere.
        </p>
      </header>

      {/* Primary Lockups on Light & Dark */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div
          style={{ backgroundColor: "#FBF7F0", borderColor: "#E6DFD1" }}
          className="flex flex-col justify-between gap-6 rounded-[28px] border-[1.5px] p-8"
        >
          <span className="text-xs font-bold text-[#5B564D]">
            Light background (#FBF7F0)
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${basePath}/brand/logo-horizontal-color.svg`}
            alt="GRE Compass horizontal logo on light background"
            width={377}
            height={72}
            className="h-auto max-h-14 w-auto max-w-full self-start"
          />
          <div className="flex flex-wrap items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/brand/logo-stacked-color.svg`}
              alt="GRE Compass stacked logo"
              width={260}
              height={158}
              className="h-24 w-auto max-w-full"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/brand/wordmark-color.svg`}
              alt="GRE Compass wordmark"
              width={297}
              height={65}
              className="h-8 w-auto max-w-full"
            />
          </div>
        </div>

        <div
          style={{ backgroundColor: "#171513", borderColor: "#3D3731" }}
          className="flex flex-col justify-between gap-6 rounded-[28px] border-[1.5px] p-8"
        >
          <span className="text-xs font-bold text-[#C4BBAE]">
            Dark background (#171513)
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${basePath}/brand/logo-horizontal-dark.svg`}
            alt="GRE Compass horizontal logo on dark background"
            width={377}
            height={72}
            className="h-auto max-h-14 w-auto max-w-full self-start"
          />
          <div className="flex flex-wrap items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/brand/logo-stacked-dark.svg`}
              alt="GRE Compass stacked logo dark variant"
              width={260}
              height={158}
              className="h-24 w-auto max-w-full"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/brand/wordmark-dark.svg`}
              alt="GRE Compass wordmark dark variant"
              width={297}
              height={65}
              className="h-8 w-auto max-w-full"
            />
          </div>
        </div>
      </section>

      {/* Single-Color Variants */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div
          style={{ backgroundColor: "#FFFFFF", borderColor: "#E6DFD1" }}
          className="flex items-center justify-between rounded-[22px] border-[1.5px] p-6"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${basePath}/brand/logo-horizontal-mono-black.svg`}
            alt="GRE Compass single-color black logo"
            width={377}
            height={72}
            className="h-11 w-auto"
          />
          <span className="text-xs font-semibold text-[#5B564D]">Mono black</span>
        </div>
        <div
          style={{ backgroundColor: "#1F1D1A", borderColor: "#3D3731" }}
          className="flex items-center justify-between rounded-[22px] border-[1.5px] p-6"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${basePath}/brand/logo-horizontal-mono-white.svg`}
            alt="GRE Compass single-color white logo"
            width={377}
            height={72}
            className="h-11 w-auto"
          />
          <span className="text-xs font-semibold text-[#C4BBAE]">Mono white</span>
        </div>
      </section>

      {/* Clear Space & Minimum Sizes */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="surface-card space-y-4 p-6">
          <h2 style={{ color: "var(--ink)" }} className="font-display text-xl font-bold">
            Clear space
          </h2>
          <p style={{ color: "var(--ink-muted)" }} className="text-sm">
            Keep a minimum breathing room equal to <strong>½× the icon width</strong>{" "}
            around every side of the mark and horizontal lockup.
          </p>
          <div
            style={{ backgroundColor: "var(--surface-warm)" }}
            className="flex items-center justify-center rounded-[18px] p-8"
          >
            <div
              style={{ borderColor: "var(--mint-solid)" }}
              className="border-2 border-dashed p-6"
            >
              <BrandIcon className="h-16 w-16" variant="color" />
            </div>
          </div>
        </div>

        <div className="surface-card space-y-4 p-6">
          <h2 style={{ color: "var(--ink)" }} className="font-display text-xl font-bold">
            Minimum sizes &amp; scale test
          </h2>
          <p style={{ color: "var(--ink-muted)" }} className="text-sm">
            Icon mark stays crisp down to <strong>16 px</strong> (favicons). Use at least{" "}
            <strong>120 px wide</strong> for the full horizontal lockup.
          </p>
          <div
            style={{ backgroundColor: "var(--surface-warm)" }}
            className="flex flex-wrap items-end gap-6 rounded-[18px] p-6"
          >
            {[128, 64, 32, 16].map((sz) => (
              <div key={sz} className="flex flex-col items-center gap-2">
                <div style={{ width: sz, height: sz }}>
                  <BrandIcon className="h-full w-full" variant="color" />
                </div>
                <span
                  style={{ color: "var(--ink-muted)" }}
                  className="text-[11px] font-semibold"
                >
                  {sz} px
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Colors */}
      <section className="surface-card space-y-4 p-6">
        <h2 style={{ color: "var(--ink)" }} className="font-display text-xl font-bold">
          Logo colors (from DESIGN.md)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PALETTE.map((c) => {
            const swatch = c.hex.split(" / ")[0]!;
            return (
              <div
                key={c.name}
                style={{
                  backgroundColor: "var(--surface-warm)",
                  borderColor: "var(--border)",
                }}
                className="rounded-[16px] border p-3.5"
              >
                <div
                  className="h-10 w-full rounded-[10px] border border-black/10"
                  style={{ backgroundColor: swatch }}
                />
                <p style={{ color: "var(--ink)" }} className="mt-2.5 text-sm font-bold">
                  {c.name}
                </p>
                <p
                  style={{ color: "var(--ink-muted)" }}
                  className="text-xs font-semibold tabular-nums"
                >
                  {c.hex}
                </p>
                <p style={{ color: "var(--ink-muted)" }} className="mt-1 text-xs">
                  {c.role}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Do's and Don'ts */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div
          style={{
            backgroundColor: "var(--mint-tint)",
            borderColor: "var(--mint-border)",
          }}
          className="space-y-2.5 rounded-[22px] border-[1.5px] p-6"
        >
          <h2
            style={{ color: "var(--mint-ink)" }}
            className="flex items-center gap-2 font-display text-lg font-bold"
          >
            <Check className="h-5 w-5" aria-hidden="true" />
            Do
          </h2>
          <ul
            style={{ color: "var(--mint-ink)" }}
            className="list-disc space-y-1 pl-5 text-sm"
          >
            <li>Use the full-color SVG on Warm Paper (#FBF7F0) or white.</li>
            <li>Switch to the dark-background variant on #171513 or dark surfaces.</li>
            <li>Use single-color mono variants for print, stamps, or watermarks.</li>
          </ul>
        </div>

        <div
          style={{
            backgroundColor: "var(--coral-tint)",
            borderColor: "var(--coral-border)",
          }}
          className="space-y-2.5 rounded-[22px] border-[1.5px] p-6"
        >
          <h2
            style={{ color: "var(--coral-ink)" }}
            className="flex items-center gap-2 font-display text-lg font-bold"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            Don&apos;t
          </h2>
          <ul
            style={{ color: "var(--coral-ink)" }}
            className="list-disc space-y-1 pl-5 text-sm"
          >
            <li>Stretch, skew, rotate, or add drop shadows or gradients to the mark.</li>
            <li>Swap in university, ETS, or GRE logos alongside our wordmark.</li>
            <li>Place the color logo over busy photos without a solid container.</li>
          </ul>
        </div>
      </section>

      {/* Downloadable SVGs */}
      <section className="surface-card space-y-4 p-6">
        <h2 style={{ color: "var(--ink)" }} className="font-display text-xl font-bold">
          Download brand files{" "}
          <code
            style={{ backgroundColor: "var(--surface-warm)" }}
            className="rounded-lg px-2 py-0.5 font-mono text-sm font-semibold"
          >
            /public/brand/
          </code>
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {DOWNLOADS.map((d) => (
            <a
              key={d.file}
              href={d.file}
              download
              style={{
                backgroundColor: "var(--surface-warm)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
              className="flex items-center justify-between rounded-[14px] border px-4 py-2.5 text-xs font-bold transition hover:scale-[1.01]"
            >
              <span>{d.label}</span>
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
