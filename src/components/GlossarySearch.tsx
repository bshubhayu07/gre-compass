"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { GlossaryItem } from "@/data/gre-guide";

export function GlossarySearch({ items }: { items: GlossaryItem[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState<"ALL" | GlossaryItem["category"]>("ALL");

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "ALL" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q)
      );
    });
  }, [items, deferredQuery, category]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="glossary-search" className="sr-only">
            Search glossary terms
          </label>
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms (e.g. moratorium, ScoreSelect, I-20)..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400"
          />
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Glossary categories"
        >
          {(["ALL", "GRE", "Admissions", "Finance"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                category === cat
                  ? "bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              }`}
            >
              {cat === "ALL" ? "All" : cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No glossary terms match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <div key={item.term} className="surface-card p-4">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.term}
                </dt>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {item.category}
                </span>
              </div>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.definition}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
