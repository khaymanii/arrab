import Link from "next/link";

import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 border-t border-line pt-5 md:flex-row md:items-end md:justify-between md:gap-12",
        className,
      )}
    >
      <div>
        <p className="eyebrow text-ink-3">{eyebrow}</p>
        <h2 className="display mt-4 max-w-3xl text-[clamp(2.3rem,5vw,4.5rem)]">{title}</h2>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-4 md:max-w-xs md:items-end md:text-right">
        {description ? (
          <p className="max-w-sm text-[0.9rem] leading-relaxed text-ink-3">{description}</p>
        ) : null}
        {href ? (
          <Link href={href} className="eyebrow-sm arrow-slide text-ink hover:text-signal">
            {linkLabel}
            <span aria-hidden="true">↗</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  meta,
  className,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  meta?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("border-b border-line", className)}>
      <div className="wrap py-12 sm:py-16 lg:py-20">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <p className="eyebrow text-ink-3">{eyebrow}</p>
          {meta ? <div className="eyebrow-sm text-ink-3">{meta}</div> : null}
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-20">
          <h1 className="display text-[clamp(3.2rem,9vw,7.5rem)]">{title}</h1>
          {intro ? (
            <p className="max-w-md text-[1rem] leading-relaxed text-ink-2 lg:pb-2">{intro}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function TagList({
  tags,
  className,
  prefix = "",
}: {
  tags: string[];
  className?: string;
  prefix?: string;
}) {
  if (tags.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      {tags.map((tag) => (
        <li key={tag} className="eyebrow-sm text-ink-3">
          {prefix}
          {tag}
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({
  eyebrow = "Open file",
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden border border-dashed border-line bg-paper-2/60 p-8 sm:p-12", className)}>
      <span
        aria-hidden="true"
        className="absolute -right-8 -top-10 select-none font-serif text-[12rem] leading-none text-ink/5"
      >
        ∅
      </span>
      <p className="eyebrow text-signal">{eyebrow}</p>
      <h3 className="display mt-4 max-w-xl text-[clamp(1.9rem,3.5vw,2.8rem)]">{title}</h3>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-3">{description}</p>
      {action ? (
        <Link href={action.href} className="eyebrow-sm arrow-slide mt-7 inline-flex text-ink hover:text-signal">
          {action.label}
          <span aria-hidden="true">↗</span>
        </Link>
      ) : null}
    </div>
  );
}
