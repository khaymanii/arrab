import Link from "next/link";

import { EntryCard } from "@/components/studio/EntryCard";
import { Markdown } from "@/components/studio/Markdown";
import { ShareRow } from "@/components/studio/ShareRow";
import { StageTrack } from "@/components/studio/StageTrack";
import { VisualFrame } from "@/components/studio/VisualFrame";
import type { RelatedEntry } from "@/lib/content/queries";
import type { Idea } from "@/lib/content/schema";
import { formatDate } from "@/lib/format";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export function IdeaDetailView({
  idea,
  related,
}: {
  idea: Idea;
  related: RelatedEntry[];
}) {
  const room = getRoom(idea.discipline);

  return (
    <article>
      <header className={cn("border-b border-ink bg-[var(--tone)] text-[var(--tone-ink)]", room.tone)}>
        <div className="wrap pt-6 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--tone-line)] pb-4">
            <Link href="/ideas" className="eyebrow-sm link-line opacity-75 hover:opacity-100">
              ← Ideas & experiments
            </Link>
            <p className="eyebrow-sm opacity-55">Open file · {room.label} room</p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow text-[var(--tone-bright)]">{STAGE_LABELS[idea.stage]}</p>
              <h1 className="display mt-3 text-[clamp(2.9rem,7vw,6.6rem)]">{idea.title}</h1>
              {idea.subtitle ? (
                <p className="mt-4 max-w-2xl font-serif text-[clamp(1.3rem,2.3vw,2rem)] italic leading-[1.15] text-[var(--tone-bright)]">
                  {idea.subtitle}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-md text-[0.9rem] leading-relaxed opacity-75">{idea.summary}</p>
              <Link
                href={room.href}
                className="eyebrow-sm arrow-slide mt-5 inline-flex text-[var(--tone-bright)]"
              >
                Enter the {room.label} room <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="wrap pt-8">
        <StageTrack stage={idea.stage} />
      </div>

      <div className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow text-ink-3">File notes</p>
            <dl className="mt-4">
              <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="eyebrow-sm pt-0.5 text-ink-3">Stage</dt>
                <dd className="text-[0.82rem]">{STAGE_LABELS[idea.stage]}</dd>
              </div>
              <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="eyebrow-sm pt-0.5 text-ink-3">Room</dt>
                <dd className="text-[0.82rem]">{room.label}</dd>
              </div>
              <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="eyebrow-sm pt-0.5 text-ink-3">Filed</dt>
                <dd className="text-[0.82rem]">{formatDate(idea.publishedAt)}</dd>
              </div>
              {idea.tags.length > 0 ? (
                <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                  <dt className="eyebrow-sm pt-0.5 text-ink-3">Tags</dt>
                  <dd className="text-[0.82rem] text-ink-2">{idea.tags.join(", ")}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-7 border-t border-line pt-4">
              <ShareRow title={idea.title} />
            </div>
          </div>
        </aside>

        <div className="lg:col-span-8 lg:col-start-5">
          <VisualFrame
            visual={idea.visual}
            className="aspect-[16/10] w-full border border-line"
            sizes="(min-width: 1024px) 66vw, 100vw"
            priority
          />

          <div className="mt-10">
            <Markdown content={idea.body} />
          </div>

          {idea.inspiration ? (
            <section className="mt-12 border-t border-line pt-5">
              <p className="eyebrow text-ink-3">Inspiration</p>
              <blockquote className="mt-4 max-w-2xl border-l-2 border-signal pl-5 font-serif text-[1.5rem] italic leading-[1.25] text-ink">
                {idea.inspiration}
              </blockquote>
            </section>
          ) : null}

          {idea.concept ? (
            <section className="mt-10 border-t border-line pt-5">
              <p className="eyebrow text-ink-3">Concept</p>
              <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">{idea.concept}</p>
            </section>
          ) : null}

          {related.length > 0 ? (
            <section className="mt-14 border-t border-ink pt-5">
              <div className="flex items-baseline justify-between gap-4">
                <p className="eyebrow text-ink-3">Connected files</p>
                <Link href="/archive" className="eyebrow-sm link-line text-ink hover:text-signal">
                  Archive
                </Link>
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-3">
                {related.map((item, index) => (
                  <EntryCard
                    key={item.id}
                    entry={{
                      id: item.id,
                      title: item.title,
                      summary: item.summary,
                      meta: item.meta,
                      href: item.href,
                      visual: item.visual,
                      index: String(index + 1).padStart(2, "0"),
                    }}
                    showSummary={false}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <div className="mt-12 border-t border-line pt-4">
            <ShareRow title={idea.title} />
          </div>
        </div>
      </div>
    </article>
  );
}
