import type { Metadata } from "next";

import { ArchiveNav } from "@/components/studio/ArchiveNav";
import {
  FilterableGrid,
  type FilterableItem,
} from "@/components/studio/Filterable";
import { PageHeader, SectionHeading } from "@/components/studio/Section";
import { ideaCard } from "@/lib/cards";
import { getPublishedIdeas } from "@/lib/content/queries";
import { IDEA_STAGES, type Idea } from "@/lib/content/schema";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";

export const metadata: Metadata = {
  title: "Ideas & Experiments",
  description:
    "The open files of the Arrab studio: early concepts, prototypes, research and experiments across technology, fashion and music.",
  alternates: { canonical: "/ideas" },
  openGraph: {
    title: "Ideas & Experiments — Arrab",
    description:
      "Early concepts, prototypes and open questions from across the studio.",
    url: "/ideas",
    images: [
      {
        url: "/api/og?title=Ideas%20%26%20Experiments&label=Open%20files&kind=studio",
        width: 1200,
        height: 630,
      },
    ],
  },
};

const STAGE_NOTES: Record<(typeof IDEA_STAGES)[number], string> = {
  exploring: "A question has been noticed. No direction chosen yet.",
  researching: "Reading, collecting references and testing assumptions.",
  conceptualising: "The idea is taking a shape and a set of boundaries.",
  prototyping: "A rough version exists and is being used.",
  "in-development": "The work is being built in earnest.",
  completed: "The idea has become something finished and documented.",
  archived: "The thread is closed for now, kept for the record.",
};

export default async function IdeasPage() {
  const ideas = await getPublishedIdeas();

  const items: FilterableItem[] = ideas.map((idea: Idea, index) => ({
    ...ideaCard(idea, index),
    category: getRoom(idea.discipline).label,
  }));

  const stageCounts = IDEA_STAGES.map((stage) => ({
    stage,
    count: ideas.filter((idea) => idea.stage === stage).length,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Archive / Ideas & Experiments"
        title="Open files"
        intro="Not everything becomes a project. This is where Arrab documents early concepts, research, prototypes and questions that are still moving."
        meta={`${String(ideas.length).padStart(2, "0")} open ideas`}
      />

      <div className="wrap pt-6">
        <ArchiveNav active="/ideas" />
      </div>

      <section className="wrap pt-10 sm:pt-14">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-4 lg:grid-cols-7">
          {stageCounts.map(({ stage, count }) => (
            <div
              key={stage}
              className="flex min-h-26 flex-col justify-between bg-paper p-3.5"
            >
              <span className="eyebrow-sm text-ink-3">
                {STAGE_LABELS[stage]}
              </span>
              <span className="font-mono text-2xl tabular-nums text-ink">
                {String(count).padStart(2, "0")}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-14 sm:py-20">
        <SectionHeading
          eyebrow="The archive"
          title="Ideas in progress"
          description="Every file records its stage, its room and the projects it connects to. Filter by discipline to wander through one line of thought."
        />
        <div className="mt-8">
          <FilterableGrid
            items={items}
            allLabel="All disciplines"
            emptyTitle="No ideas filed in this room yet"
            emptyText="The archive is still opening. Try another room."
          />
        </div>
      </section>

      <section className="border-t border-ink bg-paper-2">
        <div className="wrap py-12 sm:py-16">
          <SectionHeading
            eyebrow="How files move"
            title="From question to archive"
            description="A file does not have to become a product. The stage records what is true now, not what might happen."
          />
          <div className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {IDEA_STAGES.map((stage) => (
              <div key={stage} className="border-t border-line pt-3">
                <p className="eyebrow-sm text-signal">{STAGE_LABELS[stage]}</p>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-3">
                  {STAGE_NOTES[stage]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
