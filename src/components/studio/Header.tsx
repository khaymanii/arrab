"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NAV_LINKS } from "@/lib/rooms";
import { cn } from "@/lib/utils";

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

function NavIcon({ href, className }: { href: string; className?: string }) {
  const shared = {
    viewBox: "0 0 20 20",
    fill: "none",
    "aria-hidden": true,
    className,
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (href) {
    case "/technology":
      return (
        <svg {...shared}>
          <rect x="6" y="6" width="8" height="8" rx="1.2" />
          <path d="M8 3.2v2.8M12 3.2v2.8M8 14v2.8M12 14v2.8M3.2 8H6M3.2 12H6M14 8h2.8M14 12h2.8" />
        </svg>
      );
    case "/fashion":
      return (
        <svg {...shared}>
          <path d="M10 7.2a1.8 1.8 0 1 1 1.8 1.8c-.6 0-1 .4-1 1v.6" />
          <path d="M10 10.6 4.1 14.2c-.8.5-.4 1.4.5 1.4h10.8c.9 0 1.3-.9.5-1.4L10 10.6Z" />
        </svg>
      );
    case "/music":
      return (
        <svg {...shared}>
          <path d="M8 13.4V5.3l7-1.6v7.5" />
          <circle cx="6.2" cy="13.4" r="1.8" />
          <circle cx="13.2" cy="11.2" r="1.8" />
        </svg>
      );
    case "/archive":
      return (
        <svg {...shared}>
          <path d="M3.5 7 10 3.8 16.5 7 10 10.2 3.5 7Z" />
          <path d="M3.5 10.2 10 13.4l6.5-3.2" />
          <path d="M3.5 13.4 10 16.6l6.5-3.2" />
        </svg>
      );
    default:
      return (
        <svg {...shared}>
          <circle cx="10" cy="7" r="2.7" />
          <path d="M4.6 16.4a5.4 5.4 0 0 1 10.8 0" />
        </svg>
      );
  }
}

function MobileTabBar({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Mobile primary"
      className="fixed inset-x-0 bottom-0 z-60 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid h-16 grid-cols-5">
        {NAV_LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <li key={link.href} className="min-w-0">
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex h-full flex-col items-center justify-center gap-1 px-0.5 font-mono text-[0.52rem] uppercase leading-none tracking-[0.03em] transition-colors sm:text-[0.58rem]",
                  active ? "text-ink" : "text-ink-3 hover:text-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-1/2 top-0 h-0.5 w-8 -translate-x-1/2 rounded-full transition-all duration-300",
                    active ? "bg-signal opacity-100" : "opacity-0",
                  )}
                />
                <span
                  className={cn(
                    "flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-300",
                    active
                      ? "bg-highlight text-black"
                      : "bg-transparent group-hover:bg-paper-2",
                  )}
                >
                  <NavIcon
                    href={link.href}
                    className="h-[17px] w-[17px] shrink-0"
                  />
                </span>
                <span className="max-w-full truncate">{link.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();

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
            <ThemeToggle />

            <Link
              href="/search"
              className="flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              aria-label="Search the studio"
            >
              <SearchIcon className="h-4.25 w-4.25" />
            </Link>
          </div>
        </div>
      </header>

      <MobileTabBar pathname={pathname} />
    </>
  );
}
