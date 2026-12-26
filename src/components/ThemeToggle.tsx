"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemePref = "system" | "light" | "dark";

const STORAGE_KEY = "gre-compass-theme";
const THEME_EVENT = "gre-compass-theme-change";

function readThemePref(): ThemePref {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return "system";
}

function applyTheme(pref: ThemePref) {
  if (typeof document === "undefined") return;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = pref === "dark" || (pref === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

function subscribe(callback: () => void) {
  const onChange = () => callback();
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    if (readThemePref() === "system") applyTheme("system");
    callback();
  };
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_EVENT, onChange);
  mq.addEventListener("change", onSystemChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_EVENT, onChange);
    mq.removeEventListener("change", onSystemChange);
  };
}

export function ThemeToggle() {
  const pref = useSyncExternalStore<ThemePref>(subscribe, readThemePref, () => "system");

  const cycleTheme = () => {
    const next: ThemePref =
      pref === "system" ? "light" : pref === "light" ? "dark" : "system";
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write error
    }
    applyTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const label =
    pref === "system"
      ? "Theme: System (click for Light)"
      : pref === "light"
        ? "Theme: Light (click for Dark)"
        : "Theme: Dark (click for System)";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
        color: "var(--ink)",
      }}
      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] transition hover:scale-105 active:scale-95"
    >
      {pref === "system" && <Monitor className="h-4 w-4" aria-hidden="true" />}
      {pref === "light" && <Sun className="h-4 w-4" aria-hidden="true" />}
      {pref === "dark" && <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}
