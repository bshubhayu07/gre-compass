"use client";

import { useId, useState } from "react";
import { HelpCircle } from "lucide-react";

export function Tooltip({ term, definition }: { term: string; definition: string }) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span className="relative inline-flex items-center gap-1">
      {term ? (
        <span
          style={{ borderColor: "var(--border-strong)" }}
          className="border-b border-dashed"
        >
          {term}
        </span>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        aria-label={term ? `Explain ${term}` : "More information"}
        style={{ color: "var(--ink-muted)" }}
        className="relative inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition before:absolute before:-inset-2 before:content-[''] hover:scale-110"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--on-primary)",
            boxShadow: "var(--shadow-hover)",
          }}
          className="absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-2xl p-3 text-left text-xs font-normal leading-relaxed"
        >
          {definition}
        </span>
      )}
    </span>
  );
}
