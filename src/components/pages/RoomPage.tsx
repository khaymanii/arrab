import Link from "next/link";

import { FilterableGrid, type FilterableItem } from "@/components/studio/Filterable";
import { ListRow } from "@/components/studio/EntryCard";
import { RoomHero, RoomSwitcher } from "@/components/studio/Room";
import { EmptyState, SectionHeading } from "@/components/studio/Section";
import { VisualFrame } from "@/components/studio/VisualFrame";
import { articleCard, projectCard, projectCategory } from "@/lib/cards";
import {
  getPublishedArticles,
  getPublishedIdeas,
  getPublishedProjects,
} from "@/lib/content/queries";
import type { Discipline } from "@/lib/content/schema";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export async function RoomPage({ discipline }: { discipline: Discipline }) {
  const room = getRoom(discipline);
  const [projects, ideas, articles] = await Promise.all([
    getPublishedProjects(discipline),
    getPublishedIdeas(discipline),
    getPublishedArticles(),
  ]);

  const projectIds = new Set(projects.map((project) => project.id));
  const roomArticles = articles
    .filter((article) => article.relatedProjectIds.some((id) => projectIds.has(id)))
    .slice(0, 3);
  const journal = roomArticles.length > 0 ? roomArticles : articles.slice(0, 2);

  const items: FilterableItem[] = projects.map((project, index) => ({
    ...projectCard(project, index),
    category: projectCategory(project),
  }));

  return (
    <div>
      <RoomHero
        room={room}
        meta={`${String(projects.length).padStart(2, "0")} project files · ${String(ideas.length).padStart(2, "0")} open experiments`}
      />

      <section className="wrap py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <p className="eyebrow text-ink-3">Territory</p>
            <p className="mt-4 max-w-[17rem] text-[0.82rem] leading-relaxed text-ink-3">{room.description}</p>
          </div>
          <div className="lg:col-span-9">
            <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
              {room.categories.map((category, index) => (
                <li
                  key={category}
                  className="flex items-baseline justify-between gap-4 border-t border-line py-2.5"
                >
                  <span className="text-[0.84rem] text-ink-2">{category}</span>
                  <span className="font-mono text-[0.58rem] tracking-[0.08em] text-ink-3">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap pb-16 sm:pb-24">
        <SectionHeading
          eyebrow={`${room.label} / Project index`}
          title={`Filed in ${room.label}`}
          description="Every project keeps its own file — concept, process, status and links. Filter by category to move through the room."
        />
        <div className="mt-8">
          {items.length > 0 ? (
            <FilterableGrid
              items={items}
              allLabel="All projects"
              emptyTitle="No projects in this category"
              emptyText="Try another filter, or return to the full room index."
            />
          ) : (
            <EmptyState
              eyebrow="Room in progress"
              title="This room is being prepared."
              description="There are no published project files here yet. The archive will open as the work is documented."
              action={{ label: "Read the journal", href: "/journal" }}
            />
          )}
        </div>
      </section>

      {ideas.length > 0 ? (
        <section className={cn("border-y border-ink bg-[var(--tone-soft)]", room.tone)}>
          <div className="wrap py-12 sm:py-16">
            <SectionHeading
              eyebrow="Open experiments"
              title="Questions from this room"
              description="Early ideas, prototypes and research that have not become projects yet."
              href="/ideas"
              linkLabel="All ideas & experiments"
            />
            <div className="mt-8 grid gap-x-10 md:grid-cols-2">
              {ideas.map((idea) => (
                <Link
                  key={idea.id}
                  href={`/ideas/${idea.slug}`}
                  className="group grid grid-cols-[5.5rem_1fr] gap-4 border-t border-ink/20 py-5 sm:grid-cols-[7rem_1fr] sm:gap-5"
                >
                  <VisualFrame visual={idea.visual} className="aspect-square w-full border border-ink/20" sizes="120px" />
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="eyebrow-sm text-ink-3">{STAGE_LABELS[idea.stage]}</span>
                      <span className="eyebrow-sm text-ink-3">Open file</span>
                    </div>
                    <h3 className="mt-2 font-serif text-[1.45rem] leading-[1.08] transition-colors group-hover:text-signal sm:text-[1.6rem]">
                      {idea.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[0.8rem] leading-relaxed text-ink-3">{idea.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="wrap py-12 sm:py-16">
        <SectionHeading
          eyebrow="Journal"
          title="Notes that touch this room"
          description="Essays, process notes and observations connected to the work here."
          href="/journal"
          linkLabel="Read the journal"
        />
        <div className="mt-8">
          {journal.map((article, index) => (
            <ListRow key={article.id} entry={articleCard(article, index)} />
          ))}
        </div>
      </section>

      <RoomSwitcher current={discipline} />
    </div>
  );
}
