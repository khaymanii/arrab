import Link from "next/link";

import { EntryCard } from "@/components/studio/EntryCard";
import { Markdown } from "@/components/studio/Markdown";
import { ShareRow } from "@/components/studio/ShareRow";
import { VisualFrame } from "@/components/studio/VisualFrame";
import type { RelatedEntry } from "@/lib/content/queries";
import type { Article } from "@/lib/content/schema";
import { formatDate } from "@/lib/format";

export function ArticleDetailView({
  article,
  related,
  previous,
  next,
  readingTime,
}: {
  article: Article;
  related: RelatedEntry[];
  previous?: Article;
  next?: Article;
  readingTime: number;
}) {
  return (
    <article>
      <header className="border-b border-line">
        <div className="wrap pt-8 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <Link href="/journal" className="eyebrow-sm link-line text-ink-3 hover:text-ink">
              ← Journal
            </Link>
            <p className="eyebrow-sm text-ink-3">
              {article.category} · {formatDate(article.publishedAt)}
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-9">
              <h1 className="display text-[clamp(2.8rem,7vw,6.8rem)]">{article.title}</h1>
              {article.subtitle ? (
                <p className="mt-5 max-w-3xl font-serif text-[clamp(1.35rem,2.4vw,2.1rem)] italic leading-[1.15] text-ink-3">
                  {article.subtitle}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-3 lg:pb-2">
              <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4 lg:grid-cols-1">
                <div>
                  <dt className="eyebrow-sm text-ink-3">Written by</dt>
                  <dd className="mt-1 text-[0.82rem]">{article.author}</dd>
                </div>
                <div>
                  <dt className="eyebrow-sm text-ink-3">Reading time</dt>
                  <dd className="mt-1 text-[0.82rem]">{readingTime} minutes</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </header>

      <div className="wrap pt-8">
        <VisualFrame
          visual={article.visual}
          className="aspect-[4/3] w-full border border-line sm:aspect-[16/8]"
          sizes="(min-width: 1440px) 1400px, 100vw"
          priority
        />
      </div>

      <div className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow text-ink-3">Filed under</p>
            <dl className="mt-4">
              <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="eyebrow-sm pt-0.5 text-ink-3">Category</dt>
                <dd className="text-[0.82rem]">{article.category}</dd>
              </div>
              <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="eyebrow-sm pt-0.5 text-ink-3">Published</dt>
                <dd className="text-[0.82rem]">{formatDate(article.publishedAt)}</dd>
              </div>
              {article.tags.length > 0 ? (
                <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
                  <dt className="eyebrow-sm pt-0.5 text-ink-3">Tags</dt>
                  <dd className="text-[0.82rem] text-ink-2">{article.tags.join(", ")}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-7 border-t border-line pt-4">
              <ShareRow title={article.title} />
            </div>
            <Link
              href="/journal"
              className="eyebrow-sm arrow-slide mt-7 inline-flex text-ink hover:text-signal"
            >
              All journal entries <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </aside>

        <div className="lg:col-span-8 lg:col-start-5">
          {article.excerpt ? (
            <p className="mb-10 border-b border-line pb-8 font-serif text-[clamp(1.5rem,2.8vw,2.2rem)] leading-[1.25] tracking-[-0.015em] text-ink">
              {article.excerpt}
            </p>
          ) : null}
          <Markdown content={article.body} />

          <div className="mt-14 border-t border-line pt-4">
            <ShareRow title={article.title} />
          </div>

          {related.length > 0 ? (
            <section className="mt-14 border-t border-ink pt-5">
              <p className="eyebrow text-ink-3">Connected files</p>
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
        </div>
      </div>

      <nav aria-label="Journal navigation" className="border-t border-ink">
        <div className="wrap grid sm:grid-cols-2">
          {previous ? (
            <Link
              href={`/journal/${previous.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-6 sm:border-b-0 sm:border-r sm:pr-8"
            >
              <span className="eyebrow-sm text-ink-3">← Previous entry</span>
              <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                {previous.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link
              href={`/journal/${next.slug}`}
              className="group flex flex-col gap-2 py-6 sm:items-end sm:pl-8 sm:text-right"
            >
              <span className="eyebrow-sm text-ink-3">Next entry →</span>
              <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                {next.title}
              </span>
            </Link>
          ) : null}
        </div>
      </nav>
    </article>
  );
}
