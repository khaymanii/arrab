import "server-only";

import {
  getAllContent,
  getAllEntries,
  getEntriesByStatus,
  getProfile,
} from "./store";
import type {
  Achievement,
  AnyEntry,
  Article,
  Collaboration,
  Discipline,
  EntryKind,
  Idea,
  Project,
  StudioProfile,
  Visual,
} from "./schema";
import { readingMinutes, truncate } from "@/lib/utils";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";

function timestamp(value?: string): number {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function byNewest<T extends { publishedAt: string; createdAt: string }>(a: T, b: T): number {
  return timestamp(b.publishedAt || b.createdAt) - timestamp(a.publishedAt || a.createdAt);
}

/* -------------------------------------------------------------------------- */
/*  Projects                                                                   */
/* -------------------------------------------------------------------------- */

export async function getPublishedProjects(discipline?: Discipline): Promise<Project[]> {
  const projects = (await getEntriesByStatus("projects", ["published"])) as Project[];
  return projects
    .filter((project) => (discipline ? project.discipline === discipline : true))
    .sort(byNewest);
}

export async function getFeaturedProjects(limit = 4): Promise<Project[]> {
  const projects = await getPublishedProjects();
  return projects
    .filter((project) => project.featured)
    .sort((a, b) => a.featuredRank - b.featuredRank || byNewest(a, b))
    .slice(0, limit);
}

export async function getProjectBySlug(
  discipline: Discipline,
  slug: string,
): Promise<Project | undefined> {
  const projects = await getPublishedProjects(discipline);
  return projects.find((project) => project.slug === slug);
}

export async function getProjectNeighbours(project: Project) {
  const projects = await getPublishedProjects(project.discipline);
  const index = projects.findIndex((item) => item.id === project.id);
  const total = projects.length;
  const wrap = total > 2;
  return {
    previous: index > 0 ? projects[index - 1] : wrap ? projects[total - 1] : undefined,
    next: index >= 0 && index < total - 1 ? projects[index + 1] : wrap ? projects[0] : undefined,
    position: index + 1,
    total,
  };
}

/* -------------------------------------------------------------------------- */
/*  Journal                                                                    */
/* -------------------------------------------------------------------------- */

export async function getPublishedArticles(limit?: number): Promise<Article[]> {
  const articles = (await getEntriesByStatus("articles", ["published"])) as Article[];
  const sorted = articles.sort(byNewest);
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const articles = await getPublishedArticles();
  return articles.find((article) => article.slug === slug);
}

export async function getJournalCategories(): Promise<string[]> {
  const articles = await getPublishedArticles();
  return [...new Set(articles.map((article) => article.category).filter(Boolean))];
}

/* -------------------------------------------------------------------------- */
/*  Archive                                                                    */
/* -------------------------------------------------------------------------- */

export async function getPublishedIdeas(discipline?: Discipline): Promise<Idea[]> {
  const ideas = (await getEntriesByStatus("ideas", ["published"])) as Idea[];
  return ideas
    .filter((idea) => (discipline ? idea.discipline === discipline : true))
    .sort(byNewest);
}

export async function getIdeaBySlug(slug: string): Promise<Idea | undefined> {
  const ideas = await getPublishedIdeas();
  return ideas.find((idea) => idea.slug === slug);
}

export async function getPublishedCollaborations(): Promise<Collaboration[]> {
  const entries = (await getEntriesByStatus("collaborations", ["published"])) as Collaboration[];
  return entries.sort((a, b) => timestamp(b.date || b.publishedAt) - timestamp(a.date || a.publishedAt));
}

export async function getPublishedAchievements(): Promise<Achievement[]> {
  const entries = (await getEntriesByStatus("achievements", ["published"])) as Achievement[];
  return entries.sort((a, b) => timestamp(b.date || b.publishedAt) - timestamp(a.date || a.publishedAt));
}

export async function getArchiveOverview() {
  const [ideas, collaborations, achievements, articles] = await Promise.all([
    getPublishedIdeas(),
    getPublishedCollaborations(),
    getPublishedAchievements(),
    getPublishedArticles(),
  ]);
  return {
    ideas,
    collaborations,
    achievements,
    articles,
    counts: {
      ideas: ideas.length,
      collaborations: collaborations.length,
      achievements: achievements.length,
      articles: articles.length,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Homepage                                                                   */
/* -------------------------------------------------------------------------- */

export async function getHomeData() {
  const [profile, featured, latest, ideas, articles, collaborations, achievements] =
    await Promise.all([
      getProfile(),
      getFeaturedProjects(3),
      getPublishedProjects(),
      getPublishedIdeas(),
      getPublishedArticles(3),
      getPublishedCollaborations(),
      getPublishedAchievements(),
    ]);

  const fallbackFeatured = latest.slice(0, 3);
  const selected = featured.length > 0 ? featured : fallbackFeatured;
  const featuredIds = new Set(selected.map((item) => item.id));

  return {
    profile,
    featured: selected,
    projects: latest,
    latest: latest.filter((item) => !featuredIds.has(item.id)).slice(0, 6),
    ideas: ideas.slice(0, 4),
    articles,
    collaborations: collaborations.slice(0, 3),
    achievements: achievements.slice(0, 3),
    counts: {
      projects: latest.length,
      ideas: ideas.length,
      articles: articles.length,
      collaborations: collaborations.length,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Entry access & admin                                                       */
/* -------------------------------------------------------------------------- */

export async function getEntryBySlug(kind: EntryKind, slug: string): Promise<AnyEntry | undefined> {
  const entries = (await getAllEntries(kind)) as AnyEntry[];
  return entries.find((entry) => entry.slug === slug);
}

export async function getEntryById(kind: EntryKind, id: string): Promise<AnyEntry | undefined> {
  const entries = (await getAllEntries(kind)) as AnyEntry[];
  return entries.find((entry) => entry.id === id);
}

export async function getAllAdminEntries(kind: EntryKind): Promise<AnyEntry[]> {
  const entries = (await getAllEntries(kind)) as AnyEntry[];
  return entries.sort((a, b) => timestamp(b.updatedAt) - timestamp(a.updatedAt));
}

export async function getAdminOverview() {
  const [projects, articles, ideas, collaborations, achievements, profile] = await Promise.all([
    getAllEntries("projects") as Promise<Project[]>,
    getAllEntries("articles") as Promise<Article[]>,
    getAllEntries("ideas") as Promise<Idea[]>,
    getAllEntries("collaborations") as Promise<Collaboration[]>,
    getAllEntries("achievements") as Promise<Achievement[]>,
    getProfile(),
  ]);

  const all = [
    ...projects.map((entry) => ({ kind: "projects" as const, entry })),
    ...articles.map((entry) => ({ kind: "articles" as const, entry })),
    ...ideas.map((entry) => ({ kind: "ideas" as const, entry })),
    ...collaborations.map((entry) => ({ kind: "collaborations" as const, entry })),
    ...achievements.map((entry) => ({ kind: "achievements" as const, entry })),
  ].sort((a, b) => timestamp(b.entry.updatedAt) - timestamp(a.entry.updatedAt));

  return {
    profile,
    recent: all.slice(0, 8),
    counts: {
      projects: projects.length,
      articles: articles.length,
      ideas: ideas.length,
      collaborations: collaborations.length,
      achievements: achievements.length,
      drafts: all.filter((item) => item.entry.status === "draft").length,
      published: all.filter((item) => item.entry.status === "published").length,
      samples: all.filter((item) => item.entry.sample).length,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Relationships                                                              */
/* -------------------------------------------------------------------------- */

export type RelatedEntry = {
  id: string;
  kind: EntryKind;
  title: string;
  summary: string;
  href: string;
  meta: string;
  visual: Visual;
};

function hrefForEntry(kind: EntryKind, entry: AnyEntry): string {
  switch (kind) {
    case "projects":
      return `/${(entry as Project).discipline}/${entry.slug}`;
    case "articles":
      return `/journal/${entry.slug}`;
    case "ideas":
      return `/ideas/${entry.slug}`;
    case "collaborations":
      return `/collaborations#${entry.slug}`;
    case "achievements":
      return `/achievements#${entry.slug}`;
  }
}

function metaForEntry(kind: EntryKind, entry: AnyEntry): string {
  switch (kind) {
    case "projects":
      return getRoom((entry as Project).discipline).label;
    case "articles":
      return (entry as Article).category || "Journal";
    case "ideas":
      return STAGE_LABELS[(entry as Idea).stage];
    case "collaborations":
      return "Collaboration";
    case "achievements":
      return (entry as Achievement).category || "Milestone";
  }
}

export async function getRelatedEntries(
  entry: AnyEntry,
  kind: EntryKind,
  limit = 3,
): Promise<RelatedEntry[]> {
  const requested = new Set(entry.relatedIds);
  const found: RelatedEntry[] = [];
  const kinds: EntryKind[] = ["projects", "articles", "ideas"];

  if (requested.size > 0) {
    const groups = await Promise.all(
      kinds.map(async (entryKind) => ({
        kind: entryKind,
        entries: (await getEntriesByStatus(entryKind, ["published"])) as AnyEntry[],
      })),
    );

    for (const group of groups) {
      for (const candidate of group.entries) {
        if (requested.has(candidate.id) && candidate.id !== entry.id) {
          found.push({
            id: candidate.id,
            kind: group.kind,
            title: candidate.title,
            summary: candidate.summary,
            href: hrefForEntry(group.kind, candidate),
            meta: metaForEntry(group.kind, candidate),
            visual: candidate.visual,
          });
        }
      }
    }
  }

  if (found.length < limit && kind === "projects") {
    const project = entry as Project;
    const sameRoom = await getPublishedProjects(project.discipline);
    for (const candidate of sameRoom) {
      if (found.length >= limit) break;
      if (candidate.id === entry.id || found.some((item) => item.id === candidate.id)) continue;
      found.push({
        id: candidate.id,
        kind: "projects",
        title: candidate.title,
        summary: candidate.summary,
        href: hrefForEntry("projects", candidate),
        meta: getRoom(candidate.discipline).label,
        visual: candidate.visual,
      });
    }
  }

  if (found.length < limit && kind === "articles") {
    const articles = await getPublishedArticles();
    for (const candidate of articles) {
      if (found.length >= limit) break;
      if (candidate.id === entry.id || found.some((item) => item.id === candidate.id)) continue;
      found.push({
        id: candidate.id,
        kind: "articles",
        title: candidate.title,
        summary: candidate.summary,
        href: hrefForEntry("articles", candidate),
        meta: candidate.category,
        visual: candidate.visual,
      });
    }
  }

  if (found.length < limit && kind === "ideas") {
    const idea = entry as Idea;
    const sameRoom = await getPublishedIdeas(idea.discipline);
    for (const candidate of sameRoom) {
      if (found.length >= limit) break;
      if (candidate.id === entry.id || found.some((item) => item.id === candidate.id)) continue;
      found.push({
        id: candidate.id,
        kind: "ideas",
        title: candidate.title,
        summary: candidate.summary,
        href: hrefForEntry("ideas", candidate),
        meta: metaForEntry("ideas", candidate),
        visual: candidate.visual,
      });
    }
  }

  return found.slice(0, limit);
}

/* -------------------------------------------------------------------------- */
/*  Search                                                                     */
/* -------------------------------------------------------------------------- */

export type SearchResult = {
  id: string;
  kind: EntryKind;
  title: string;
  summary: string;
  href: string;
  meta: string;
  tags: string[];
  score: number;
};

export async function searchContent(rawQuery: string): Promise<SearchResult[]> {
  const query = rawQuery.trim().toLowerCase();
  if (query.length < 2) return [];
  const terms = query.split(/\s+/).filter(Boolean);

  const groups = await Promise.all([
    getPublishedProjects(),
    getPublishedArticles(),
    getPublishedIdeas(),
  ]);

  const candidates: Array<{ kind: EntryKind; entry: AnyEntry }> = [
    ...groups[0].map((entry) => ({ kind: "projects" as const, entry })),
    ...groups[1].map((entry) => ({ kind: "articles" as const, entry })),
    ...groups[2].map((entry) => ({ kind: "ideas" as const, entry })),
  ];

  const results: SearchResult[] = [];

  for (const { kind, entry } of candidates) {
    const title = entry.title.toLowerCase();
    const summary = `${entry.summary} ${entry.subtitle}`.toLowerCase();
    const body = entry.body.toLowerCase();
    const tags = [entry.tags.join(" "), (entry as Project).category ?? ""].join(" ").toLowerCase();
    const haystack = `${title} ${summary} ${body} ${tags}`;

    if (!terms.every((term) => haystack.includes(term))) continue;

    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 6;
      if (summary.includes(term)) score += 3;
      if (tags.includes(term)) score += 2;
      if (body.includes(term)) score += 1;
    }

    results.push({
      id: entry.id,
      kind,
      title: entry.title,
      summary: entry.summary || truncate(entry.body, 180),
      href: hrefForEntry(kind, entry),
      meta: metaForEntry(kind, entry),
      tags: entry.tags,
      score,
    });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 30);
}

export async function getSearchSuggestions(): Promise<Array<{ label: string; href: string }>> {
  const [projects, ideas, articles] = await Promise.all([
    getPublishedProjects(),
    getPublishedIdeas(),
    getPublishedArticles(3),
  ]);

  return [
    ...projects.slice(0, 3).map((project) => ({
      label: project.title,
      href: hrefForEntry("projects", project),
    })),
    ...ideas.slice(0, 2).map((idea) => ({
      label: idea.title,
      href: hrefForEntry("ideas", idea),
    })),
    ...articles.slice(0, 2).map((article) => ({
      label: article.title,
      href: hrefForEntry("articles", article),
    })),
  ];
}

/* -------------------------------------------------------------------------- */
/*  Misc                                                                       */
/* -------------------------------------------------------------------------- */

export async function getSiteData() {
  return getAllContent();
}

export async function getStudioProfile(): Promise<StudioProfile> {
  return getProfile();
}

export function articleReadingTime(article: Article): number {
  return readingMinutes(article.body);
}

export function getEntryHref(kind: EntryKind, entry: AnyEntry): string {
  return hrefForEntry(kind, entry);
}

export function getEntryMeta(kind: EntryKind, entry: AnyEntry): string {
  return metaForEntry(kind, entry);
}
