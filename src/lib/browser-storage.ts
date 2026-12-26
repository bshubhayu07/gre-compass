"use client";

import { useMemo, useSyncExternalStore } from "react";

export const SHORTLIST_KEY = "gre-compass-shortlist";
const SHORTLIST_EVENT = "gre-compass-shortlist-change";

function readShortlistSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(SHORTLIST_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribeShortlist(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SHORTLIST_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SHORTLIST_EVENT, cb);
  };
}

/**
 * Shared React 19-safe localStorage shortlist hook (zero setState-in-effect warnings).
 */
export function useShortlist(maxItems = 12): {
  shortlist: string[];
  toggleShortlist: (slug: string) => void;
} {
  const rawShortlist = useSyncExternalStore(
    subscribeShortlist,
    readShortlistSnapshot,
    () => "[]",
  );

  const shortlist = useMemo<string[]>(() => {
    try {
      const arr: unknown = JSON.parse(rawShortlist);
      return Array.isArray(arr)
        ? arr.filter((x): x is string => typeof x === "string").slice(0, maxItems)
        : [];
    } catch {
      return [];
    }
  }, [rawShortlist, maxItems]);

  const toggleShortlist = (slug: string) => {
    const next = shortlist.includes(slug)
      ? shortlist.filter((s) => s !== slug)
      : [...shortlist, slug].slice(0, maxItems);
    try {
      window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors in private browsing
    }
    window.dispatchEvent(new Event(SHORTLIST_EVENT));
  };

  return { shortlist, toggleShortlist };
}

/**
 * Triggers a clean client-side download without leaking object URLs.
 */
export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * UTF-8 safe base64 encoding using TextEncoder (replaces deprecated escape/unescape).
 */
export function encodeShareJson(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export function decodeShareJson(encoded: string): unknown {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
