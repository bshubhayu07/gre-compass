export type PillarTone = "mint" | "sky" | "marigold" | "coral" | "iris" | "neutral";

const PILLAR_STYLE_MAP: Record<PillarTone, React.CSSProperties> = {
  mint: {
    backgroundColor: "var(--mint-tint)",
    color: "var(--mint-ink)",
    borderColor: "var(--mint-border)",
  },
  sky: {
    backgroundColor: "var(--sky-tint)",
    color: "var(--sky-ink)",
    borderColor: "var(--sky-border)",
  },
  marigold: {
    backgroundColor: "var(--marigold-tint)",
    color: "var(--marigold-ink)",
    borderColor: "var(--marigold-border)",
  },
  coral: {
    backgroundColor: "var(--coral-tint)",
    color: "var(--coral-ink)",
    borderColor: "var(--coral-border)",
  },
  iris: {
    backgroundColor: "var(--iris-tint)",
    color: "var(--iris-ink)",
    borderColor: "var(--iris-border)",
  },
  neutral: {
    backgroundColor: "var(--surface-warm)",
    color: "var(--ink)",
    borderColor: "var(--border)",
  },
};

export function PillarBadge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: PillarTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      style={PILLAR_STYLE_MAP[tone]}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${className}`}
    >
      {children}
    </span>
  );
}
