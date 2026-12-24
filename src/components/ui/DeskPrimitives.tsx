"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

export function HeroReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function DeskLiftCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const start = performance.now();
    const durationMs = 680;
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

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
