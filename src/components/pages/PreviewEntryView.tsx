import Link from "next/link";

import { Markdown } from "@/components/studio/Markdown";
import { VisualFrame } from "@/components/studio/VisualFrame";
import type { Achievement, Collaboration, EntryKind } from "@/lib/content/schema";
import { formatDate } from "@/lib/format";
import { getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

/**
 * A plain reading view for archive entries, used by the admin preview route.
 * Collaborations and milestones normally appear on their index pages, so this
 * keeps their full copy reviewable before publishing.
 */
export function PreviewEntryView({
  kind,
  entry,
}: {
  kind: EntryKind;
  entry: Collaboration | Achievement;
}) {
  const discipline = kind === "collaborations" ? (entry as Collaboration).disciplines[0] : undefined;
  const tone = discipline ? getRoom(discipline).tone : "tone-studio";
  const collaborator = kind === "collaborations" ? (entry as Collaboration).collaborator : "";
  const date = kind === "collaborations" ? (entry as Collaboration).date : (entry as Achievement).date;
  const category = kind === "achievements" ? (entry as Achievement).category : "Collaboration";
  const externalUrl = kind === "achievements" ? (entry as Achievement).externalUrl : "";

  return (
    <article>
      <header className={cn("border-b border-ink bg-[var(--tone)] text-[var(--tone-ink)]", tone)}>
        <div className="wrap pt-6 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--tone-line)] pb-4">
            <Link href={kind === "collaborations" ? "/collaborations" : "/achievements"} className="eyebrow-sm link-line opacity-75 hover:opacity-100">
              ← {kind === "collaborations" ? "Collaborations" : "Achievements"}
            </Link>
            <p className="eyebrow-sm opacity-55">{category}</p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              {collaborator ? <p className="eyebrow text-[var(--tone-bright)]">{collaborator}</p> : null}
              <h1 className="display mt-3 text-[clamp(2.9rem,7vw,6.6rem)]">{entry.title}</h1>
              {entry.subtitle ? (
                <p className="mt-4 max-w-2xl font-serif text-[clamp(1.3rem,2.3vw,2rem)] italic leading-[1.15] text-[var(--tone-bright)]">
                  {entry.subtitle}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-md text-[0.9rem] leading-relaxed opacity-75">{entry.summary}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-5 border-t border-[var(--tone-line)] pt-4">
                <div>
                  <dt className="eyebrow-sm opacity-50">{kind === "collaborations" ? "Collaboration" : "Milestone"}</dt>
                  <dd className="mt-1 text-[0.8rem]">{date ? formatDate(date) : "—"}</dd>
                </div>
                {discipline ? (
                  <div>
                    <dt className="eyebrow-sm opacity-50">Room</dt>
                    <dd className="mt-1 text-[0.8rem]">{getRoom(discipline).label}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </div>
        </div>
      </header>

      <div className="wrap pt-8">
        <VisualFrame visual={entry.visual} className="aspect-[16/9] w-full border border-line" sizes="(min-width: 1440px) 1400px, 100vw" />
      </div>

      <div className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow text-ink-3">File notes</p>
            <dl className="mt-4">
              <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="eyebrow-sm pt-0.5 text-ink-3">Category</dt>
                <dd className="text-[0.82rem]">{category}</dd>
              </div>
              {date ? (
                <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                  <dt className="eyebrow-sm pt-0.5 text-ink-3">Date</dt>
                  <dd className="text-[0.82rem]">{formatDate(date)}</dd>
                </div>
              ) : null}
              {entry.tags.length > 0 ? (
                <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                  <dt className="eyebrow-sm pt-0.5 text-ink-3">Tags</dt>
                  <dd className="text-[0.82rem] text-ink-2">{entry.tags.join(", ")}</dd>
                </div>
              ) : null}
            </dl>

            {externalUrl ? (
              <a href={externalUrl} target="_blank" rel="noreferrer" className="eyebrow-sm arrow-slide mt-5 inline-flex text-ink hover:text-signal">
                External link <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </div>
        </aside>

        <div className="lg:col-span-8 lg:col-start-5">
          <Markdown content={entry.body} />

          {kind === "collaborations" && (entry as Collaboration).contribution ? (
            <section className="mt-12 border-t border-line pt-5">
              <p className="eyebrow text-ink-3">Contribution</p>
              <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">{(entry as Collaboration).contribution}</p>
            </section>
          ) : null}

          {kind === "collaborations" && (entry as Collaboration).credits.length > 0 ? (
            <section className="mt-10 border-t border-line pt-5">
              <p className="eyebrow text-ink-3">Credits</p>
              <dl className="mt-4 max-w-xl">
                {(entry as Collaboration).credits.map((credit, index) => (
                  <div key={`${credit.role}-${index}`} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-2.5">
                    <dt className="eyebrow-sm text-ink-3">{credit.role}</dt>
                    <dd className="text-[0.85rem] text-ink-2">{credit.name}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          {entry.gallery.length > 0 ? (
            <section className="mt-10 border-t border-line pt-5">
              <p className="eyebrow text-ink-3">Gallery</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {entry.gallery.map((item) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={item.url} src={item.url} alt={item.alt} loading="lazy" className="w-full border border-line object-cover" />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
