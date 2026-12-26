import Link from "next/link";

import type { StudioProfile } from "@/lib/content/schema";
import { ARCHIVE_LINKS, ROOMS } from "@/lib/rooms";
import { StudioMark } from "./StudioMark";

const STUDIO_LINKS = [
  { label: "About the studio", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Search", href: "/search" },
  { label: "Contact", href: "/about#contact" },
];

export function Footer({ profile }: { profile: StudioProfile }) {
  return (
    <footer className="mt-20 border-t border-ink bg-ink text-paper sm:mt-28">
      <div className="wrap pt-14 pb-8 sm:pt-20">
        <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow text-paper/45">Studio invitation</p>
            <h2 className="display mt-5 max-w-xl text-[clamp(2.6rem,5.5vw,4.6rem)] text-paper">
              Have an idea that doesn&rsquo;t fit in one room?
            </h2>
            <a
              href={`mailto:${profile.email}`}
              className="mt-8 inline-flex items-baseline gap-3 border-b border-paper/30 pb-1 text-lg transition-colors hover:border-signal hover:text-signal sm:text-xl"
            >
              {profile.email}
              <span aria-hidden="true" className="text-sm">
                ↗
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/55">
              {profile.availability}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:pt-1">
            <div>
              <p className="eyebrow-sm text-paper/40">Rooms</p>
              <ul className="mt-4 space-y-2.5">
                {ROOMS.map((room) => (
                  <li key={room.key}>
                    <Link
                      href={room.href}
                      className="group inline-flex items-baseline gap-2 text-sm text-paper/80 transition-colors hover:text-signal"
                    >
                      <span className="font-mono text-[0.58rem] text-paper/35">
                        {room.index}
                      </span>
                      {room.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="eyebrow-sm text-paper/40">Archive</p>
              <ul className="mt-4 space-y-2.5">
                {ARCHIVE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-paper/80 transition-colors hover:text-signal"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="eyebrow-sm text-paper/40">Studio</p>
              <ul className="mt-4 space-y-2.5">
                {STUDIO_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-paper/80 transition-colors hover:text-signal"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-paper/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.12em] text-paper/45">
            <span className="status-dot text-acid" aria-hidden="true" />
            {profile.location || "Working globally"} · {profile.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.65rem] uppercase tracking-widest text-paper/40">
            {profile.socials.map((social) => (
              <a
                key={social.href}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-paper"
              >
                {social.label}
              </a>
            ))}
            <span>© {new Date().getFullYear()} Arrab</span>
            <Link href="/admin" className="transition-colors hover:text-paper">
              Studio admin
            </Link>
          </div>
        </div>

        <div className="mt-8 flex items-end justify-between gap-4 overflow-hidden border-t border-paper/10 pt-6">
          <span className="flex shrink-0 items-center gap-2 pb-2">
            <StudioMark className="h-4 w-4 text-signal" />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none whitespace-nowrap pb-2 text-[clamp(4.5rem,21vw,19rem)] font-semibold uppercase leading-[0.78] tracking-[-0.075em] text-paper"
          >
            arrab
          </span>
          <span className="shrink-0 pb-2 text-right font-mono text-[0.55rem] uppercase leading-relaxed tracking-[0.12em] text-paper/35">
            One studio
            <br />
            Three rooms
          </span>
        </div>
      </div>
    </footer>
  );
}
