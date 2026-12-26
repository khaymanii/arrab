import Link from "next/link";

import type { Visual } from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { VisualFrame } from "./VisualFrame";

export type CardEntry = {
  id: string;
  title: string;
  summary: string;
  meta: string;
  href: string;
  visual: Visual;
  tags?: string[];
  badge?: string;
  date?: string;
  index?: string;
};

export function EntryCard({
  entry,
  aspect = "aspect-[4/5]",
  priority = false,
  showSummary = true,
  showTags = false,
  className,
}: {
  entry: CardEntry;
  aspect?: string;
  priority?: boolean;
  showSummary?: boolean;
  showTags?: boolean;
  className?: string;
}) {
  return (
    <Link href={entry.href} className={cn("group block", className)}>
      <VisualFrame
        visual={entry.visual}
        className={cn("w-full border border-line", aspect)}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        priority={priority}
      />
      <div className="mt-3.5 flex items-baseline justify-between gap-3 border-t border-line pt-2.5">
        <span className="eyebrow-sm text-ink-3">{entry.meta}</span>
        <span className="eyebrow-sm text-ink-3">
          {entry.badge ?? entry.index ?? ""}
        </span>
      </div>
      <div className="mt-2 flex items-start justify-between gap-4">
        <h3 className="max-w-[22ch] font-serif text-[1.65rem] leading-[1.05] tracking-[-0.02em] transition-colors duration-300 group-hover:text-signal sm:text-[1.9rem]">
          {entry.title}
        </h3>
        <span
          aria-hidden="true"
          className="mt-1 shrink-0 text-sm text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
        >
          ↗
        </span>
      </div>
      {showSummary && entry.summary ? (
        <p className="mt-2.5 line-clamp-2 max-w-[40ch] text-[0.82rem] leading-relaxed text-ink-3">
          {entry.summary}
        </p>
      ) : null}
      {showTags && entry.tags && entry.tags.length > 0 ? (
        <p className="mt-3 font-mono text-[0.6rem] uppercase tracking-widest text-ink-3">
          {entry.tags.slice(0, 3).join(" · ")}
        </p>
      ) : null}
    </Link>
  );
}

export function FeatureCard({
  entry,
  reverse = false,
  className,
}: {
  entry: CardEntry;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={entry.href}
      className={cn(
        "group grid gap-6 border-t border-ink pt-5 md:grid-cols-2 md:gap-10",
        className,
      )}
    >
      <div className={cn(reverse && "md:order-2")}>
        <VisualFrame
          visual={entry.visual}
          className="aspect-4/3 w-full border border-line"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
      <div
        className={cn(
          "flex flex-col justify-between py-1",
          reverse && "md:order-1",
        )}
      >
        <div className="flex items-baseline justify-between gap-4">
          <span className="eyebrow text-ink-3">{entry.meta}</span>
          <span className="eyebrow-sm text-ink-3">{entry.index}</span>
        </div>
        <div className="mt-8">
          <h3 className="display text-[clamp(2.2rem,4.4vw,4.1rem)] transition-colors duration-300 group-hover:text-signal">
            {entry.title}
          </h3>
          <p className="mt-4 max-w-md text-[0.92rem] leading-relaxed text-ink-3">
            {entry.summary}
          </p>
          <p className="eyebrow-sm arrow-slide mt-7 text-ink">
            {entry.badge ?? "View file"}
            <span aria-hidden="true">↗</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export function ListRow({
  entry,
  showSummary = true,
  className,
}: {
  entry: CardEntry & { date?: string };
  showSummary?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={entry.href}
      className={cn(
        "group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-2 border-t border-line py-5 transition-colors hover:border-ink md:grid-cols-[3.5rem_1.4fr_1fr_7rem_2rem] md:gap-6 md:py-6",
        className,
      )}
    >
      <span className="eyebrow-sm text-ink-3">{entry.index}</span>
      <div className="min-w-0">
        <h3 className="font-serif text-[1.45rem] leading-[1.1] tracking-[-0.02em] transition-colors group-hover:text-signal sm:text-[1.8rem]">
          {entry.title}
        </h3>
        {showSummary && entry.summary ? (
          <p className="mt-1.5 line-clamp-2 text-[0.8rem] leading-relaxed text-ink-3 md:hidden">
            {entry.summary}
          </p>
        ) : null}
      </div>
      <p className="hidden max-w-sm text-[0.8rem] leading-relaxed text-ink-3 md:block">
        {entry.summary}
      </p>
      <span className="eyebrow-sm hidden text-right text-ink-3 md:block">
        {entry.meta}
      </span>
      <span
        aria-hidden="true"
        className="col-start-3 row-start-1 justify-self-end text-sm text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal md:col-start-auto md:row-start-auto"
      >
        ↗
      </span>
      <span className="eyebrow-sm col-start-1 row-start-2 text-ink-3 md:hidden">
        {entry.meta}
      </span>
      {entry.date ? (
        <span className="eyebrow-sm col-start-3 row-start-2 justify-self-end text-ink-3 md:hidden">
          {entry.date}
        </span>
      ) : null}
    </Link>
  );
}
