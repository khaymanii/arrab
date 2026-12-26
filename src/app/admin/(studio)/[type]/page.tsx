import Link from "next/link";
import { notFound } from "next/navigation";

import { getAllAdminEntries } from "@/lib/content/queries";
import {
  isEntryKind,
  type Achievement,
  type AnyEntry,
  type Article,
  type Collaboration,
  type EntryKind,
  type Idea,
  type Project,
} from "@/lib/content/schema";
import { formatDateShort } from "@/lib/format";
import { STAGE_LABELS, STATUS_LABELS, getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

const COLLECTION: Record<EntryKind, { title: string; singular: string; plural: string }> = {
  projects: { title: "Projects", singular: "project", plural: "projects" },
  articles: { title: "Journal", singular: "journal entry", plural: "journal entries" },
  ideas: { title: "Ideas", singular: "idea", plural: "ideas" },
  collaborations: { title: "Collaborations", singular: "collaboration", plural: "collaborations" },
  achievements: { title: "Milestones", singular: "milestone", plural: "milestones" },
};

export async function generateMetadata({ params }: PageProps<"/admin/[type]">) {
  const { type } = await params;
  return { title: isEntryKind(type) ? COLLECTION[type].title : "Content" };
}

const STATUS_STYLES: Record<string, string> = {
  published: "border-tech bg-tech-soft text-tech-deep",
  draft: "border-line bg-paper-2 text-ink-2",
  archived: "border-line bg-transparent text-ink-3",
};

function entryMeta(kind: EntryKind, entry: AnyEntry): string {
  switch (kind) {
    case "projects": {
      const project = entry as Project;
      return `${getRoom(project.discipline).label} · ${STAGE_LABELS[project.phase]}`;
    }
    case "articles":
      return (entry as Article).category || "Journal";
    case "ideas": {
      const idea = entry as Idea;
      return `${getRoom(idea.discipline).label} · ${STAGE_LABELS[idea.stage]}`;
    }
    case "collaborations":
      return (entry as Collaboration).collaborator || "Collaboration";
    case "achievements":
      return (entry as Achievement).category || "Milestone";
  }
}

function publicHref(kind: EntryKind, entry: AnyEntry): string | null {
  if (entry.status !== "published") return null;
  if (kind === "projects") return `/${(entry as Project).discipline}/${entry.slug}`;
  if (kind === "articles") return `/journal/${entry.slug}`;
  if (kind === "ideas") return `/ideas/${entry.slug}`;
  if (kind === "collaborations") return `/collaborations#${entry.slug}`;
  return `/achievements#${entry.slug}`;
}

export default async function AdminCollectionPage({ params, searchParams }: PageProps<"/admin/[type]">) {
  const { type } = await params;
  if (!isEntryKind(type)) notFound();

  const { status } = await searchParams;
  const requested = Array.isArray(status) ? status[0] : status;
  const entries = await getAllAdminEntries(type);

  const counts = {
    all: entries.length,
    draft: entries.filter((entry) => entry.status === "draft").length,
    published: entries.filter((entry) => entry.status === "published").length,
    archived: entries.filter((entry) => entry.status === "archived").length,
  };

  const visible =
    requested && requested in counts && requested !== "all"
      ? entries.filter((entry) => entry.status === requested)
      : entries;

  const labels = COLLECTION[type];

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow text-ink-3">Studio desk / Content</p>
          <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">{labels.title}</h1>
          <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink-3">
            {counts.published} published · {counts.draft} drafts · {counts.archived} archived
          </p>
        </div>
        <Link href={`/admin/${type}/new`} className="btn">
          New {labels.singular}
        </Link>
      </header>

      <nav aria-label="Filter by status" className="mt-4 flex flex-wrap gap-1.5">
        {(["all", "draft", "published", "archived"] as const).map((key) => {
          const active = key === "all" ? !requested || requested === "all" : requested === key;
          const label = key === "all" ? "All" : STATUS_LABELS[key];
          return (
            <Link
              key={key}
              href={key === "all" ? `/admin/${type}` : `/admin/${type}?status=${key}`}
              className={cn(
                "border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] transition-colors",
                active ? "border-ink bg-ink text-paper" : "border-line text-ink-3 hover:border-ink hover:text-ink",
              )}
            >
              {label} <span className="opacity-60">{counts[key]}</span>
            </Link>
          );
        })}
      </nav>

      {visible.length === 0 ? (
        <div className="mt-8 border border-dashed border-line px-6 py-14 text-center">
          <p className="font-serif text-2xl">{requested && requested !== "all" ? "Nothing in this view" : `No ${labels.plural} yet`}</p>
          <p className="mt-2 text-[0.82rem] text-ink-3">
            {requested && requested !== "all"
              ? "Try a different status filter, or create something new."
              : "Create the first file and it will appear on the public site when published."}
          </p>
          <Link href={`/admin/${type}/new`} className="btn mt-5">
            New {labels.singular}
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[38rem] border-collapse text-left">
            <thead>
              <tr className="border-y border-ink">
                <th className="py-2 pr-4 font-mono text-[0.55rem] font-normal uppercase tracking-[0.14em] text-ink-3">Title</th>
                <th className="py-2 pr-4 font-mono text-[0.55rem] font-normal uppercase tracking-[0.14em] text-ink-3">Status</th>
                <th className="hidden py-2 pr-4 font-mono text-[0.55rem] font-normal uppercase tracking-[0.14em] text-ink-3 sm:table-cell">
                  Details
                </th>
                <th className="hidden py-2 pr-4 font-mono text-[0.55rem] font-normal uppercase tracking-[0.14em] text-ink-3 md:table-cell">
                  Updated
                </th>
                <th className="py-2 text-right font-mono text-[0.55rem] font-normal uppercase tracking-[0.14em] text-ink-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((entry) => {
                const live = publicHref(type, entry);
                return (
                  <tr key={entry.id} className="border-b border-line align-top">
                    <td className="py-3 pr-4">
                      <Link href={`/admin/${type}/${entry.id}`} className="group block">
                        <span className="font-serif text-lg leading-snug transition-colors group-hover:text-signal">
                          {entry.title}
                        </span>
                        <span className="mt-0.5 block font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ink-3">
                          {entry.slug}
                          {entry.featured ? " · featured" : ""}
                          {entry.sample ? " · sample" : ""}
                        </span>
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          "inline-block border px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.1em]",
                          STATUS_STYLES[entry.status],
                        )}
                      >
                        {STATUS_LABELS[entry.status]}
                      </span>
                    </td>
                    <td className="hidden py-3 pr-4 text-[0.75rem] text-ink-3 sm:table-cell">{entryMeta(type, entry)}</td>
                    <td className="hidden py-3 pr-4 font-mono text-[0.62rem] tabular-nums text-ink-3 md:table-cell">
                      {formatDateShort(entry.updatedAt)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-3">
                        <Link
                          href={`/preview/${type}/${entry.id}`}
                          target="_blank"
                          className="font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ink-3 hover:text-ink"
                        >
                          Preview
                        </Link>
                        {live ? (
                          <Link
                            href={live}
                            target="_blank"
                            className="font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ink-3 hover:text-ink"
                          >
                            Live ↗
                          </Link>
                        ) : null}
                        <Link
                          href={`/admin/${type}/${entry.id}`}
                          className="font-mono text-[0.55rem] uppercase tracking-[0.1em] text-signal hover:text-signal-deep"
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
