"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import type { StudioProfile } from "@/lib/content/schema";
import { ARCHIVE_LINKS, NAV_LINKS } from "@/lib/rooms";
import { cn } from "@/lib/utils";
import { StudioMark } from "./StudioMark";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="8.5"
        cy="8.5"
        r="5.25"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M12.5 12.5L17 17" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 12L12 4M12 4H5.5M12 4V10.5"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export function Header({ profile }: { profile: StudioProfile }) {
  const pathname = usePathname();
  // Tying the open state to the current route means navigation closes the
  // overlay without an effect or a cascading render.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-18">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-ink"
            aria-label="Arrab — studio home"
          >
            <span className="sr-only">Arrab studio</span>
            <span className="text-[1.15rem] font-semibold leading-none tracking-[-0.055em]">
              arrab
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-5 lg:flex xl:gap-7"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "eyebrow-sm relative py-1 transition-colors duration-300 hover:text-signal",
                    active ? "text-signal" : "text-ink",
                  )}
                >
                  {link.label}
                  {active ? (
                    <span
                      className="absolute -bottom-1 left-0 h-px w-full bg-signal"
                      aria-hidden="true"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              aria-label="Search the studio"
            >
              <SearchIcon className="h-4.25 w-4.25" />
            </Link>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpenPath(pathname)}
              className="flex h-9 items-center gap-2 border border-line px-3 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper lg:hidden"
              aria-expanded={open}
              aria-controls="studio-menu"
              aria-label="Open menu"
            >
              <span className="flex w-4 flex-col gap-0.75" aria-hidden="true">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-full bg-current" />
                <span className="h-px w-2/3 bg-current" />
              </span>
              <span className="eyebrow-sm hidden xs:block">Menu</span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="studio-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Studio menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-70 overflow-y-auto bg-paper"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpenPath(null);
            }}
          >
            <div className="wrap flex h-16 items-center justify-between border-b border-line">
              <span className="flex items-center gap-2.5">
                <StudioMark className="h-3.75 w-3.75 text-signal" />
                <span className="text-[1.15rem] font-semibold leading-none tracking-[-0.055em]">
                  arrab
                </span>
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => {
                  setOpenPath(null);
                  triggerRef.current?.focus();
                }}
                className="flex h-9 items-center gap-2 border border-line px-3 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                <span className="eyebrow-sm">Close</span>
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 3l10 10M13 3L3 13"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  />
                </svg>
              </button>
            </div>

            <div className="wrap grid gap-12 py-10 sm:py-14 lg:grid-cols-[1.4fr_1fr]">
              <nav aria-label="Mobile primary">
                <ul>
                  {NAV_LINKS.map((link, index) => {
                    const active = isActive(pathname, link.href);
                    return (
                      <motion.li
                        key={link.href}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.05 + index * 0.035,
                          duration: 0.4,
                        }}
                        className="border-b border-line"
                      >
                        <Link
                          href={link.href}
                          className="group flex items-baseline justify-between gap-4 py-3"
                          aria-current={active ? "page" : undefined}
                        >
                          <span
                            className={cn(
                              "display text-[2.4rem] leading-none transition-colors group-hover:text-signal sm:text-[3.2rem]",
                              active && "text-signal",
                            )}
                          >
                            {link.label}
                          </span>
                          <span className="eyebrow-sm text-ink-3">
                            0{index + 1}
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22, duration: 0.4 }}
                className="flex flex-col justify-between gap-10"
              >
                <div>
                  <p className="eyebrow text-ink-3">The archive</p>
                  <ul className="mt-4 space-y-4">
                    {ARCHIVE_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="group flex items-start justify-between gap-4"
                        >
                          <span>
                            <span className="block text-[1.05rem] font-medium transition-colors group-hover:text-signal">
                              {link.label}
                            </span>
                            <span className="mt-0.5 block text-[0.8rem] text-ink-3">
                              {link.description}
                            </span>
                          </span>
                          <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line pt-6">
                  <p className="eyebrow text-ink-3">Studio</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-2 block text-[0.95rem] underline decoration-signal decoration-1 underline-offset-4"
                  >
                    {profile.email}
                  </a>
                  <p className="mt-2 max-w-xs text-[0.8rem] leading-relaxed text-ink-3">
                    {profile.availability}
                  </p>
                  <Link
                    href="/search"
                    className="eyebrow-sm mt-6 inline-flex items-center gap-2 text-ink"
                  >
                    <SearchIcon className="h-3.5 w-3.5" /> Search the archive
                  </Link>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
