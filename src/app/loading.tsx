import { BrandIcon } from "@/components/BrandLogo";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4"
    >
      <div className="animate-pulse">
        <BrandIcon className="h-14 w-14" />
      </div>
      <p style={{ color: "var(--ink-muted)" }} className="text-sm font-semibold">
        Loading GRE Compass…
      </p>
    </div>
  );
}
