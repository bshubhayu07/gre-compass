/**
 * Original "Northbound Compass" brand mark (Concept A) — strictly 3 colors from DESIGN.md.
 * Inline SVG ensures zero network requests, instant theme switching, and crisp 16–512 px rendering.
 */
export function BrandIcon({
  className = "h-9 w-9",
  variant = "auto",
}: {
  className?: string;
  variant?: "auto" | "color" | "dark" | "mono-black" | "mono-white";
}) {
  if (variant === "auto") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="18"
          className="fill-[#1F1D1A] dark:fill-[#F5F0E8]"
        />
        <path
          d="M32 11.5 L48.5 30 Q32 38.5 15.5 30 Z"
          className="fill-[#69A5F5] dark:fill-[#1F62B5]"
        />
        <circle
          cx="32"
          cy="26.5"
          r="3.9"
          className="fill-[#1F1D1A] dark:fill-[#F5F0E8]"
        />
        <path
          d="M15.5 36.2 Q24 41.2 32 45 Q40 41.2 48.5 36.2 L48.5 42.8 Q40 47.8 32 51.8 Q24 47.8 15.5 42.8 Z"
          className="fill-[#48BE90] dark:fill-[#1B7A57]"
        />
      </svg>
    );
  }

  const palettes = {
    color: { bg: "#1F1D1A", top: "#69A5F5", bot: "#48BE90", dot: "#1F1D1A" },
    dark: { bg: "#F5F0E8", top: "#1F62B5", bot: "#1B7A57", dot: "#F5F0E8" },
    "mono-black": { bg: "#000000", top: "#FFFFFF", bot: "#FFFFFF", dot: "#000000" },
    "mono-white": { bg: "#FFFFFF", top: "#000000", bot: "#000000", dot: "#FFFFFF" },
  }[variant];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="60" height="60" rx="18" fill={palettes.bg} />
      <path d="M32 11.5 L48.5 30 Q32 38.5 15.5 30 Z" fill={palettes.top} />
      <circle cx="32" cy="26.5" r="3.9" fill={palettes.dot} />
      <path
        d="M15.5 36.2 Q24 41.2 32 45 Q40 41.2 48.5 36.2 L48.5 42.8 Q40 47.8 32 51.8 Q24 47.8 15.5 42.8 Z"
        fill={palettes.bot}
      />
    </svg>
  );
}
