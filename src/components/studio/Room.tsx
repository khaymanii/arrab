import Link from "next/link";

import type { Room } from "@/lib/rooms";
import { ROOMS } from "@/lib/rooms";
import { cn } from "@/lib/utils";
import { VisualFrame } from "./VisualFrame";

export function RoomHero({ room, meta }: { room: Room; meta?: string }) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-ink/20 bg-(--tone)",
        room.tone,
      )}
    >
      <div className="wrap pt-8 text-(--tone-ink) sm:pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-(--tone-line) pb-4">
          <p className="eyebrow">
            Room {room.index} — {room.label}
          </p>
          {meta ? <p className="eyebrow-sm opacity-60">{meta}</p> : null}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <div>
            <h1 className="display text-[clamp(3.8rem,11vw,9.5rem)]">
              {room.label}
            </h1>
            <p className="mt-4 max-w-lg font-serif text-[clamp(1.4rem,2.6vw,2.1rem)] italic leading-[1.15] tracking-[-0.02em] text-(--tone-bright)">
              {room.tagline}
            </p>
          </div>
          <div className="max-w-md lg:pb-3">
            <p className="text-[0.92rem] leading-relaxed opacity-80">
              {room.manifesto}
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-(--tone-line) pt-4">
              {room.categories.slice(0, 5).map((category) => (
                <li key={category} className="eyebrow-sm opacity-55">
                  {category}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="wrap mt-10 sm:mt-14">
        <VisualFrame
          visual={{
            art: room.art,
            seed: `arrab-room-${room.key}-hero`,
            image: "",
            alt: `Abstract artwork for the Arrab ${room.label} room`,
            caption: "",
          }}
          className="aspect-4/3 w-full border border-(--tone-line) border-b-0 sm:aspect-16/7"
          sizes="100vw"
          priority
        />
      </div>
    </section>
  );
}

export function RoomSwitcher({
  current,
  className,
}: {
  current?: string;
  className?: string;
}) {
  const others = ROOMS.filter((room) => room.key !== current);
  return (
    <section className={cn("border-t border-ink", className)}>
      <div className="wrap py-10 sm:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="eyebrow text-ink-3">Continue through the studio</p>
          <Link
            href="/"
            className="eyebrow-sm arrow-slide text-ink hover:text-signal"
          >
            Studio floor <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {others.map((room) => (
            <Link
              key={room.key}
              href={room.href}
              className={cn(
                "group relative flex min-h-44 flex-col justify-between overflow-hidden border border-ink p-5 text-(--tone-ink) transition-transform duration-500 hover:-translate-y-1 sm:p-6",
                room.tone,
                "bg-(--tone)",
              )}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="eyebrow-sm opacity-60">Room {room.index}</span>
                <span
                  aria-hidden="true"
                  className="text-lg transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </div>
              <div>
                <h3 className="display text-[2.4rem] leading-none">
                  {room.label}
                </h3>
                <p className="mt-2 text-[0.8rem] opacity-65">{room.tagline}</p>
              </div>
              <span
                aria-hidden="true"
                className="absolute -right-6 -top-8 h-28 w-28 rounded-full border border-(--tone-line) transition-transform duration-700 group-hover:scale-125"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Marquee({
  items = ["Technology", "Fashion", "Music", "Ideas", "Journal", "Archive"],
  className,
}: {
  items?: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "marquee overflow-hidden border-y border-ink bg-ink py-3.5 text-paper sm:py-4",
        className,
      )}
    >
      <div className="marquee-track">
        {[0, 1].map((group) => (
          <div
            key={group}
            className="flex shrink-0 items-center"
            aria-hidden={group === 1}
          >
            {items.map((item, index) => (
              <span key={`${group}-${item}`} className="flex items-center">
                <span className="display px-5 text-[1.9rem] leading-none sm:text-[2.6rem]">
                  {item}
                </span>
                <span className="text-[0.55rem] text-signal" aria-hidden="true">
                  ●
                </span>
                {index === items.length - 1 ? (
                  <span className="eyebrow-sm ml-5 text-paper/35">
                    Arrab Studio
                  </span>
                ) : null}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
