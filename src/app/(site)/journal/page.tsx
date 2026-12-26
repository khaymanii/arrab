import type { Metadata } from "next";

import { EntryCard } from "@/components/studio/EntryCard";
import { FilterableList, type FilterableItem } from "@/components/studio/Filterable";
import { ArchiveNav } from "@/components/studio/ArchiveNav";
import { PageHeader, SectionHeading } from "@/components/studio/Section";
import { articleCard } from "@/lib/cards";
import { articleReadingTime, getPublishedArticles } from "@/lib/content/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Essays, process notes, technical writing and observations from the Arrab studio — across technology, fashion and music.",
  alternates: { canonical: "/journal" },
  openGraph: {
    title: "Journal — Arrab",
    description: "Essays, process notes and observations from across the studio.",
    url: "/journal",
    images: [{ url: "/api/og?title=Journal&label=Notes%20from%20the%20studio&kind=studio", width: 1200, height: 630 }],
  },
};

export default async function JournalPage() {
  const articles = await getPublishedArticles();
  const lead = articles.find((article) => article.featured) ?? articles[0];
  const rest = articles.filter((article) => article.id !== lead?.id);

  const items: FilterableItem[] = rest.map((article, index) => ({
    ...articleCard(article, index),
    category: article.category || "Journal",
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Journal / Archive"
        title="Notes from the studio"
        intro="Essays, process notes, technical writing and observations from across the rooms. Published when there is something worth saying."
        meta={`${String(articles.length).padStart(2, "0")} entries`}
      />

      <div className="wrap pt-6">
        <ArchiveNav active="/journal" />
      </div>

      {lead ? (
        <section className="wrap pt-12 pb-16 sm:pt-16">
          <div className="flex items-baseline justify-between gap-4 border-t border-ink pt-5">
            <p className="eyebrow text-ink-3">Latest entry</p>
            <p className="eyebrow-sm text-ink-3">
              {formatDate(lead.publishedAt)} · {articleReadingTime(lead)} min read
            </p>
          </div>
          <div className="mt-8">
            <EntryCard
              entry={{ ...articleCard(lead), badge: `${articleReadingTime(lead)} min read` }}
              aspect="aspect-[16/9] sm:aspect-[16/8]"
              priority
            />
          </div>
        </section>
      ) : null}

      <section className="wrap pb-16 sm:pb-24">
        <SectionHeading
          eyebrow="All entries"
          title="The journal index"
          description="Filter by category, or read straight through. Every entry can be connected to the projects it came from."
        />
        <div className="mt-8">
          {articles.length > 0 ? (
            <FilterableList
              items={items}
              allLabel="All entries"
              emptyTitle="No entries in this category"
              emptyText="Try another filter to keep reading."
            />
          ) : (
            <div className="border-y border-line py-16 text-center">
              <p className="eyebrow text-signal">Empty file</p>
              <h3 className="display mt-4 text-3xl">The first entry is being written.</h3>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-3">
                Essays and studio notes will appear here as they are published.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-ink">
        <div className="wrap py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-12">
            <p className="eyebrow text-ink-3 lg:col-span-3">Editorial note</p>
            <div className="lg:col-span-9">
              <p className="display max-w-3xl text-[clamp(1.9rem,3.8vw,3.4rem)] leading-[1.05]">
                The journal is part of the archive, not separate from it. Notes lead to projects; projects lead back to
                notes.
              </p>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-3">
                Arrab publishes essays, process documentation and research. All entries are written and edited in the
                studio.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
