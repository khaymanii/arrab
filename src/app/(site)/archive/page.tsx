import type { Metadata } from "next";
import Link from "next/link";

import { ArchiveNav } from "@/components/studio/ArchiveNav";
import { ListRow } from "@/components/studio/EntryCard";
import { PageHeader, SectionHeading } from "@/components/studio/Section";
import { articleCard } from "@/lib/cards";
import { getArchiveOverview } from "@/lib/content/queries";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Archive",
  description:
    "The shared Arrab archive: ideas and experiments, collaborations, achievements and journal entries from across the studio.",
  alternates: { canonical: "/archive" },
  openGraph: {
    title: "The Archive — Arrab",
    description:
      "Ideas, collaborations, milestones and notes from across the studio.",
    url: "/archive",
    images: [
      {
        url: "/api/og?title=The%20Archive&label=One%20studio%2C%20many%20threads&kind=studio",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default async function ArchivePage() {
  const { ideas, collaborations, achievements, articles, counts } =
    await getArchiveOverview();

  const sections = [
    {
      href: "/ideas",
      eyebrow: "Open files",
      title: "Ideas & Experiments",
      count: counts.ideas,
      description:
        "Concepts, research and prototypes that have not become projects yet.",
      latest: ideas[0]
        ? `${ideas[0].title} — ${STAGE_LABELS[ideas[0].stage]}`
        : "The first idea is being filed.",
      tone: "tone-tech",
    },
    {
      href: "/collaborations",
      eyebrow: "The record",
      title: "Collaborations",
      count: counts.collaborations,
      description: "People, studios and organisations Arrab has built with.",
      latest: collaborations[0]
        ? collaborations[0].title
        : "The record is open.",
      tone: "tone-fashion",
    },
    {
      href: "/achievements",
      eyebrow: "The timeline",
      title: "Achievements",
      count: counts.achievements,
      description:
        "Launches, publications, partnerships and recognitions, in order.",
      latest: achievements[0]
        ? achievements[0].title
        : "The record starts when there is something real to record.",
      tone: "tone-music",
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Archive / Index"
        title="The shared archive"
        intro="Not everything is a finished project. The archive holds the thinking between the work: open questions, collaborations, milestones and notes."
        meta={`${String(counts.ideas + counts.collaborations + counts.achievements + counts.articles).padStart(2, "0")} files`}
      />

      <div className="wrap pt-6">
        <ArchiveNav active="/archive" />
      </div>

      <section className="wrap py-12 sm:py-16">
        <div className="grid border border-ink md:grid-cols-3">
          {sections.map((section, index) => (
            <Link
              key={section.href}
              href={section.href}
              className={cn(
                "group flex min-h-80 flex-col justify-between p-6 transition-colors duration-500 hover:bg-paper-2 sm:p-8",
                index > 0 && "border-t border-ink md:border-l md:border-t-0",
              )}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="eyebrow text-ink-3">{section.eyebrow}</p>
                <span className="font-mono text-2xl tabular-nums text-ink">
                  {String(section.count).padStart(2, "0")}
                </span>
              </div>
              <div>
                <h2 className="display mt-8 text-[clamp(2rem,3.5vw,3rem)] transition-colors group-hover:text-signal">
                  {section.title}
                </h2>
                <p className="mt-3 max-w-xs text-[0.82rem] leading-relaxed text-ink-3">
                  {section.description}
                </p>
                <p className="mt-5 line-clamp-2 border-t border-line pt-3 font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.08em] text-ink-3">
                  {section.latest}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="eyebrow-sm mt-6 inline-flex items-center gap-2 text-ink"
              >
                Open{" "}
                <span className="transition-transform group-hover:translate-x-0.5">
                  ↗
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-ink bg-paper-2">
        <div className="wrap py-12 sm:py-16">
          <SectionHeading
            eyebrow="Recently filed"
            title="Open questions"
            description="The newest ideas and experiments from the archive."
            href="/ideas"
            linkLabel="All ideas"
          />
          <div className="mt-8 grid gap-x-10 md:grid-cols-2">
            {ideas.slice(0, 4).map((idea, index) => (
              <Link
                key={idea.id}
                href={`/ideas/${idea.slug}`}
                className="group flex items-baseline justify-between gap-4 border-t border-line py-4"
              >
                <div className="min-w-0">
                  <p className="eyebrow-sm text-ink-3">
                    {getRoom(idea.discipline).label} /{" "}
                    {STAGE_LABELS[idea.stage]}
                  </p>
                  <h3 className="mt-1.5 font-serif text-[1.4rem] leading-tight transition-colors group-hover:text-signal">
                    {idea.title}
                  </h3>
                </div>
                <span className="eyebrow-sm shrink-0 text-ink-3">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </Link>
            ))}
            {ideas.length === 0 ? (
              <p className="text-sm text-ink-3">No open files yet.</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="wrap py-12 sm:py-16">
        <SectionHeading
          eyebrow="Journal"
          title="Recently published"
          description="Essays and process notes connected to the archive."
          href="/journal"
          linkLabel="Read the journal"
        />
        <div className="mt-8">
          {articles.slice(0, 3).map((article, index) => (
            <ListRow key={article.id} entry={articleCard(article, index)} />
          ))}
          {articles.length === 0 ? (
            <p className="text-sm text-ink-3">No journal entries yet.</p>
          ) : null}
        </div>
      </section>

      <section className="border-t border-ink">
        <div className="wrap py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-12">
            <p className="eyebrow text-ink-3 lg:col-span-3">A living archive</p>
            <div className="lg:col-span-9">
              <p className="display max-w-3xl text-[clamp(2rem,4vw,3.6rem)] leading-[1.02]">
                A studio should be able to show its thinking, not just its
                conclusions.
              </p>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-3">
                Files are added as the work moves. Status labels record what is
                true now — exploring, prototyping, in development, complete.
              </p>
              <Link
                href="/about#principles"
                className="eyebrow-sm arrow-slide mt-6 inline-flex text-ink hover:text-signal"
              >
                How the studio works <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
