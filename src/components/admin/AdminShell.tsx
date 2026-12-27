"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", index: "00" },
  { href: "/admin/projects", label: "Projects", index: "01" },
  { href: "/admin/articles", label: "Journal", index: "02" },
  { href: "/admin/ideas", label: "Ideas", index: "03" },
  { href: "/admin/collaborations", label: "Collaborations", index: "04" },
  { href: "/admin/achievements", label: "Milestones", index: "05" },
  { href: "/admin/media", label: "Media", index: "06" },
  { href: "/admin/settings", label: "Settings", index: "07" },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  children,
  studioName,
  sampleContent,
}: {
  children: React.ReactNode;
  studioName: string;
  sampleContent: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between overflow-y-auto border-r border-white/10 bg-ink px-6 py-7 text-paper lg:flex">
        <div>
          <Link href="/admin" className="block">
            <span className="font-serif text-3xl leading-none tracking-[-0.03em]">{studioName}</span>
            <span className="mt-1 block font-mono text-[0.55rem] uppercase tracking-[0.24em] text-paper/50">
              Studio desk
            </span>
          </Link>

          {sampleContent ? (
            <Link
              href="/admin/settings"
              className="mt-5 inline-flex items-center gap-2 border border-signal/60 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-signal"
            >
              <span className="status-dot" /> Sample content
            </Link>
          ) : null}

          <nav aria-label="Admin" className="mt-9">
            <ul className="space-y-0.5">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-baseline gap-3 border-l px-3 py-2 transition-colors",
                        active
                          ? "border-signal bg-white/[0.04] text-paper"
                          : "border-transparent text-paper/55 hover:border-paper/30 hover:text-paper",
                      )}
                    >
                      <span className="font-mono text-[0.55rem] tracking-[0.12em] opacity-50">{item.index}</span>
                      <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em]">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-10 space-y-3 border-t border-white/10 pt-5">
          <Link href="/" target="_blank" className="flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.12em] text-paper/55 hover:text-paper">
            View public site <span aria-hidden="true">↗</span>
          </Link>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="flex w-full items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.12em] text-paper/55 transition-colors hover:text-signal disabled:opacity-50"
          >
            {signingOut ? "Signing out…" : "Sign out"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link href="/admin" className="flex items-baseline gap-2">
              <span className="font-serif text-2xl leading-none">{studioName}</span>
              <span className="font-mono text-[0.5rem] uppercase tracking-[0.18em] text-ink-3">Desk</span>
            </Link>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/" target="_blank" className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3">
                Site ↗
              </Link>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3 disabled:opacity-50"
              >
                {signingOut ? "…" : "Sign out"}
              </button>
            </div>
          </div>
          <nav aria-label="Admin" className="no-scrollbar overflow-x-auto">
            <ul className="flex min-w-max gap-1 px-3 pb-2">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block whitespace-nowrap border px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.1em]",
                        active ? "border-ink bg-ink text-paper" : "border-line text-ink-3",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>

        <div className="px-4 py-8 sm:px-8 lg:px-10 lg:py-12">{children}</div>
      </div>
    </div>
  );
}
