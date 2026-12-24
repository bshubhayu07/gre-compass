"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

export interface FaqEntry {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: FaqEntry[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        const btnId = `faq-btn-${idx}`;
        return (
          <div
            key={item.q}
            style={{
              backgroundColor: "var(--surface)",
              borderColor: isOpen ? "var(--border-strong)" : "var(--border)",
              boxShadow: "var(--shadow-soft)",
            }}
            className="overflow-hidden rounded-[22px] border-[1.5px] transition-colors"
          >
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                style={{ color: "var(--ink)" }}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold sm:px-6 sm:text-[17px]"
              >
                <span>{item.q}</span>
                <span
                  style={{
                    backgroundColor: isOpen ? "var(--primary)" : "var(--surface-warm)",
                    color: isOpen ? "var(--on-primary)" : "var(--ink)",
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p
                    style={{ color: "var(--ink-muted)" }}
                    className="max-w-[70ch] px-5 pb-5 text-sm leading-relaxed sm:px-6 sm:text-[15px]"
                  >
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
