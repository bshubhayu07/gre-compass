/**
 * Original, hand-crafted inline SVG illustrations for GRE Compass ("Warm Study Desk").
 * Zero external image URLs, zero copyrighted art, theme-aware via CSS tokens.
 */

export function HeroDeskIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 360"
      fill="none"
      aria-hidden="true"
      className={`h-auto w-full select-none ${className}`}
    >
      {/* Organic soft background blobs */}
      <path
        d="M84 98C122 36 228 18 308 56C388 94 426 176 382 246C338 316 218 338 134 300C50 262 46 160 84 98Z"
        style={{ fill: "var(--marigold-block)", opacity: 0.65 }}
      />
      <ellipse
        cx="352"
        cy="128"
        rx="82"
        ry="74"
        style={{ fill: "var(--sky-block)", opacity: 0.72 }}
      />
      <ellipse
        cx="118"
        cy="266"
        rx="74"
        ry="58"
        style={{ fill: "var(--mint-block)", opacity: 0.8 }}
      />

      {/* Tilted notebook / study plan card */}
      <g transform="translate(52, 86) rotate(-7)">
        <rect
          x="0"
          y="0"
          width="196"
          height="214"
          rx="22"
          style={{
            fill: "var(--surface)",
            stroke: "var(--border-strong)",
            strokeWidth: 2,
          }}
        />
        {/* Spiral rings */}
        {[24, 52, 80, 108, 136, 164].map((rx) => (
          <circle
            key={rx}
            cx={rx}
            cy="14"
            r="5"
            style={{ fill: "var(--surface-warm)", stroke: "var(--border-strong)" }}
          />
        ))}
        <rect
          x="22"
          y="42"
          width="74"
          height="20"
          rx="10"
          style={{ fill: "var(--mint-tint)" }}
        />
        <text
          x="59"
          y="56"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          style={{ fill: "var(--mint-ink)" }}
        >
          GRE Plan
        </text>
        <rect
          x="22"
          y="78"
          width="148"
          height="10"
          rx="5"
          style={{ fill: "var(--surface-deep)" }}
        />
        <rect
          x="22"
          y="98"
          width="116"
          height="10"
          rx="5"
          style={{ fill: "var(--surface-warm)" }}
        />
        {/* Mini checklist */}
        {[128, 152, 176].map((y, idx) => (
          <g key={y}>
            <rect
              x="22"
              y={y}
              width="14"
              height="14"
              rx="4"
              style={{
                fill: idx < 2 ? "var(--mint-solid)" : "var(--surface-warm)",
                stroke: idx < 2 ? "var(--mint-solid)" : "var(--border-strong)",
              }}
            />
            {idx < 2 && (
              <path
                d={`M25.5 ${y + 7} L28 ${y + 10} L33 ${y + 4.5}`}
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <rect
              x="44"
              y={y + 3}
              width={idx === 0 ? 110 : idx === 1 ? 88 : 98}
              height="8"
              rx="4"
              style={{ fill: "var(--surface-deep)" }}
            />
          </g>
        ))}
      </g>

      {/* Overlapping university match card */}
      <g transform="translate(210, 60) rotate(5)">
        <rect
          x="0"
          y="0"
          width="198"
          height="148"
          rx="22"
          style={{
            fill: "var(--surface)",
            stroke: "var(--border-strong)",
            strokeWidth: 2,
          }}
        />
        <text x="20" y="34" fontSize="13" fontWeight="700" style={{ fill: "var(--ink)" }}>
          Shortlist matches
        </text>
        {/* Ambitious / Target / Safe bars */}
        <g transform="translate(20, 52)">
          <rect width="158" height="22" rx="11" style={{ fill: "var(--coral-tint)" }} />
          <circle cx="14" cy="11" r="5" style={{ fill: "var(--coral-solid)" }} />
          <text
            x="27"
            y="15"
            fontSize="11"
            fontWeight="700"
            style={{ fill: "var(--coral-ink)" }}
          >
            Ambitious
          </text>
        </g>
        <g transform="translate(20, 82)">
          <rect width="158" height="22" rx="11" style={{ fill: "var(--sky-tint)" }} />
          <circle cx="14" cy="11" r="5" style={{ fill: "var(--sky-solid)" }} />
          <text
            x="27"
            y="15"
            fontSize="11"
            fontWeight="700"
            style={{ fill: "var(--sky-ink)" }}
          >
            Target
          </text>
        </g>
        <g transform="translate(20, 112)">
          <rect width="158" height="22" rx="11" style={{ fill: "var(--mint-tint)" }} />
          <circle cx="14" cy="11" r="5" style={{ fill: "var(--mint-solid)" }} />
          <text
            x="27"
            y="15"
            fontSize="11"
            fontWeight="700"
            style={{ fill: "var(--mint-ink)" }}
          >
            Safe
          </text>
        </g>
      </g>

      {/* Loan EMI mini pill card */}
      <g transform="translate(198, 222) rotate(-3)">
        <rect
          x="0"
          y="0"
          width="178"
          height="94"
          rx="20"
          style={{
            fill: "var(--marigold-tint)",
            stroke: "var(--marigold-border)",
            strokeWidth: 2,
          }}
        />
        <text
          x="20"
          y="25"
          fontSize="11"
          fontWeight="700"
          style={{ fill: "var(--marigold-ink)" }}
        >
          Study loan plan
        </text>
        {/* Friendly bar chart with clear headroom below label */}
        {[20, 27, 34, 24, 40, 31].map((h, i) => (
          <rect
            key={i}
            x={20 + i * 24}
            y={80 - h}
            width="14"
            height={h}
            rx="5"
            style={{
              fill: i % 2 === 0 ? "var(--marigold-solid)" : "var(--mint-solid)",
              opacity: 0.9,
            }}
          />
        ))}
      </g>

      {/* Friendly compass emblem floating top-right */}
      <g transform="translate(362, 18)">
        <circle
          cx="32"
          cy="32"
          r="28"
          style={{
            fill: "var(--primary)",
          }}
        />
        <polygon
          points="32,14 40,32 32,36 24,32"
          style={{ fill: "var(--marigold-block)" }}
        />
        <polygon points="32,50 40,32 32,28 24,32" style={{ fill: "var(--sky-block)" }} />
        <circle cx="32" cy="32" r="4" style={{ fill: "var(--on-primary)" }} />
      </g>

      {/* Playful hand-cut confetti dots */}
      <circle
        cx="72"
        cy="54"
        r="9"
        style={{ fill: "var(--coral-solid)", opacity: 0.85 }}
      />
      <circle
        cx="404"
        cy="242"
        r="11"
        style={{ fill: "var(--iris-solid)", opacity: 0.78 }}
      />
      <rect
        x="170"
        y="302"
        width="18"
        height="18"
        rx="6"
        transform="rotate(18 179 311)"
        style={{ fill: "var(--sky-solid)", opacity: 0.85 }}
      />
    </svg>
  );
}

export function LearnDoodle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 72" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="58"
        cy="38"
        r="28"
        style={{ fill: "var(--mint-solid)", opacity: 0.18 }}
      />
      <rect
        x="14"
        y="12"
        width="54"
        height="48"
        rx="10"
        transform="rotate(-6 14 12)"
        style={{ fill: "var(--surface)", stroke: "var(--mint-solid)", strokeWidth: 2.5 }}
      />
      <rect
        x="26"
        y="24"
        width="28"
        height="6"
        rx="3"
        style={{ fill: "var(--mint-solid)" }}
      />
      <rect
        x="27"
        y="36"
        width="22"
        height="5"
        rx="2.5"
        style={{ fill: "var(--mint-border)" }}
      />
      <rect
        x="28"
        y="46"
        width="16"
        height="5"
        rx="2.5"
        style={{ fill: "var(--mint-border)" }}
      />
      <circle cx="74" cy="20" r="8" style={{ fill: "var(--marigold-solid)" }} />
    </svg>
  );
}

export function UniDoodle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 72" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="44"
        cy="40"
        r="28"
        style={{ fill: "var(--sky-solid)", opacity: 0.18 }}
      />
      <path d="M16 30 L48 14 L80 30 L48 46 Z" style={{ fill: "var(--sky-solid)" }} />
      <path
        d="M28 36 V50 C28 54 37 58 48 58 C59 58 68 54 68 50 V36"
        style={{ fill: "var(--surface)", stroke: "var(--sky-solid)", strokeWidth: 2.5 }}
      />
      <circle cx="80" cy="46" r="5" style={{ fill: "var(--coral-solid)" }} />
      <path d="M80 30 V42" style={{ stroke: "var(--coral-solid)", strokeWidth: 2.5 }} />
    </svg>
  );
}

export function LoanDoodle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 72" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="50"
        cy="38"
        r="28"
        style={{ fill: "var(--marigold-solid)", opacity: 0.22 }}
      />
      <rect
        x="18"
        y="40"
        width="14"
        height="20"
        rx="5"
        style={{ fill: "var(--marigold-solid)" }}
      />
      <rect
        x="38"
        y="28"
        width="14"
        height="32"
        rx="5"
        style={{ fill: "var(--mint-solid)" }}
      />
      <rect
        x="58"
        y="18"
        width="14"
        height="42"
        rx="5"
        style={{ fill: "var(--sky-solid)" }}
      />
      <circle cx="78" cy="18" r="6" style={{ fill: "var(--coral-solid)" }} />
    </svg>
  );
}
