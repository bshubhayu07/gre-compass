"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandIcon } from "@/components/BrandLogo";

const NAV_LINKS = [
  { href: "/gre-guide", label: "GRE Guide", dot: "var(--mint-solid)" },
  { href: "/subjects", label: "Subjects", dot: "var(--mint-solid)" },
  { href: "/study-plan", label: "Study Plan", dot: "var(--mint-solid)" },
  { href: "/recommender", label: "Recommender", dot: "var(--sky-solid)" },
  { href: "/universities", label: "Universities", dot: "var(--sky-solid)" },
  { href: "/loans", label: "Loans", dot: "var(--marigold-solid)" },
  { href: "/roadmap", label: "Roadmap", dot: "var(--iris-solid)" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg) 90%, transparent)",
        borderColor: "var(--border)",
      }}
      className="sticky top-0 z-40 border-b backdrop-blur-md"
    >
      <a
        href="#main-content"
        style={{ backgroundColor: "var(--primary)", color: "var(--on-primary)" }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          style={{ color: "var(--ink)" }}
          className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight"
        >
          <BrandIcon className="h-9 w-9 shrink-0 transition-transform hover:scale-105" />
          <span>GRE Compass</span>
        </Link>

        <nav
          aria-label="Main navigation"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
          className="hidden items-center gap-0.5 rounded-full border-[1.5px] p-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                style={
                  active
                    ? {
                        backgroundColor: "var(--surface-warm)",
                        color: "var(--ink)",
                      }
                    : { color: "var(--ink-muted)" }
                }
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition hover:opacity-90"
              >
                {active && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: link.dot }}
                    aria-hidden="true"
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/recommender"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--on-primary)",
            }}
            className="hidden cursor-pointer items-center rounded-full px-4 py-2.5 text-sm font-semibold transition hover:scale-[1.02] hover:opacity-90 active:scale-[0.97] sm:inline-flex"
          >
            Find universities
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink)",
            }}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[1.5px] lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: "var(--bg)",
              borderColor: "var(--border)",
            }}
            className="overflow-hidden border-t px-4 lg:hidden"
          >
            <div className="flex flex-col gap-1 py-3">
              {NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    style={
                      active
                        ? {
                            backgroundColor: "var(--surface-warm)",
                            color: "var(--ink)",
                          }
                        : { color: "var(--ink-muted)" }
                    }
                    className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: link.dot }}
                      aria-hidden="true"
                    />
                    {link.label}
                  </Link>
                );
              })}
              <div
                style={{ borderColor: "var(--border)" }}
                className="mt-2 border-t pt-2"
              >
                <Link
                  href="/compare"
                  onClick={() => setOpen(false)}
                  style={{ color: "var(--ink)" }}
                  className="block rounded-2xl px-3.5 py-2.5 text-sm font-semibold"
                >
                  Compare shortlist
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
