import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ArticleDetailView } from "@/components/pages/ArticleDetailView";
import { IdeaDetailView } from "@/components/pages/IdeaDetailView";
import { PreviewEntryView } from "@/components/pages/PreviewEntryView";
import { ProjectDetailView } from "@/components/pages/ProjectDetailView";
import { getAdminSession } from "@/lib/auth";
import {
  articleReadingTime,
  getAllAdminEntries,
  getEntryById,
  getRelatedEntries,
} from "@/lib/content/queries";
import {
  isEntryKind,
  type Achievement,
  type Article,
  type Collaboration,
  type Idea,
  type Project,
} from "@/lib/content/schema";
import { STATUS_LABELS } from "@/lib/rooms";

export const metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

function timestamp(value?: string): number {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function byNewest<T extends { publishedAt: string; createdAt: string }>(
  a: T,
  b: T,
) {
  return (
    timestamp(b.publishedAt || b.createdAt) -
    timestamp(a.publishedAt || a.createdAt)
  );
}

function liveHref(
  kind: string,
  entry: { slug: string; discipline?: string },
): string {
  if (kind === "projects") return `/${entry.discipline}/${entry.slug}`;
  if (kind === "articles") return `/journal/${entry.slug}`;
  if (kind === "ideas") return `/ideas/${entry.slug}`;
  if (kind === "collaborations") return `/collaborations#${entry.slug}`;
  return `/achievements#${entry.slug}`;
}

export default async function PreviewPage({
  params,
}: PageProps<"/preview/[kind]/[id]">) {
  const { kind, id } = await params;
  if (!isEntryKind(kind)) notFound();

  if (!(await getAdminSession())) {
    redirect(
      `/admin/login?next=${encodeURIComponent(`/preview/${kind}/${id}`)}`,
    );
  }

  const entry = await getEntryById(kind, id);
  if (!entry) notFound();

  const related = await getRelatedEntries(entry, kind);

  let body: React.ReactNode;

  if (kind === "projects") {
    const project = entry as Project;
    const projects = ((await getAllAdminEntries("projects")) as Project[])
      .filter((item) => item.discipline === project.discipline)
      .sort(byNewest);
    const index = projects.findIndex((item) => item.id === project.id);
    const total = projects.length;
    const wrap = total > 2;
    body = (
      <ProjectDetailView
        project={project}
        related={related}
        neighbours={{
          previous:
            index > 0
              ? projects[index - 1]
              : wrap
                ? projects[total - 1]
                : undefined,
          next:
            index >= 0 && index < total - 1
              ? projects[index + 1]
              : wrap
                ? projects[0]
                : undefined,
          position: index + 1,
          total,
        }}
      />
    );
  } else if (kind === "articles") {
    const article = entry as Article;
    const articles = ((await getAllAdminEntries("articles")) as Article[]).sort(
      byNewest,
    );
    const index = articles.findIndex((item) => item.id === article.id);
    body = (
      <ArticleDetailView
        article={article}
        related={related}
        previous={index > 0 ? articles[index - 1] : undefined}
        next={
          index >= 0 && index < articles.length - 1
            ? articles[index + 1]
            : undefined
        }
        readingTime={articleReadingTime(article)}
      />
    );
  } else if (kind === "ideas") {
    body = <IdeaDetailView idea={entry as Idea} related={related} />;
  } else {
    body = (
      <PreviewEntryView
        kind={kind}
        entry={entry as Collaboration | Achievement}
      />
    );
  }

  return (
    <>
      <div className="border-b border-signal bg-signal text-paper">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[0.55rem] uppercase tracking-[0.14em]">
              Preview
            </span>
            <span className="border border-paper/40 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-widest">
              {STATUS_LABELS[entry.status]}
            </span>
            <span className="font-mono text-[0.55rem] uppercase tracking-widest text-paper/70">
              {entry.title}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/admin/${kind}/${entry.id}`}
              className="font-mono text-[0.55rem] uppercase tracking-[0.12em] underline underline-offset-4"
            >
              Edit
            </Link>
            {entry.status === "published" ? (
              <Link
                href={liveHref(
                  kind,
                  entry as { slug: string; discipline?: string },
                )}
                className="font-mono text-[0.55rem] uppercase tracking-[0.12em] underline underline-offset-4"
              >
                View live ↗
              </Link>
            ) : (
              <span className="font-mono text-[0.55rem] uppercase tracking-widest text-paper/70">
                Draft — not public
              </span>
            )}
          </div>
        </div>
      </div>
      {body}
    </>
  );
}
