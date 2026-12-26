import type { CardEntry } from "@/components/studio/EntryCard";
import type { Article, Idea, Project } from "@/lib/content/schema";
import { formatDate } from "@/lib/format";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";

export function projectCard(project: Project, index = 0): CardEntry {
  return {
    id: project.id,
    title: project.title,
    summary: project.summary,
    meta: getRoom(project.discipline).label,
    href: `/${project.discipline}/${project.slug}`,
    visual: project.visual,
    badge: STAGE_LABELS[project.phase],
    index: String(index + 1).padStart(2, "0"),
    tags: project.tags,
  };
}

export function articleCard(article: Article, index = 0): CardEntry {
  return {
    id: article.id,
    title: article.title,
    summary: article.excerpt || article.summary,
    meta: article.category,
    href: `/journal/${article.slug}`,
    visual: article.visual,
    date: formatDate(article.publishedAt),
    index: String(index + 1).padStart(2, "0"),
    badge: formatDate(article.publishedAt),
    tags: article.tags,
  };
}

export function ideaCard(idea: Idea, index = 0): CardEntry {
  return {
    id: idea.id,
    title: idea.title,
    summary: idea.summary,
    meta: getRoom(idea.discipline).label,
    href: `/ideas/${idea.slug}`,
    visual: idea.visual,
    badge: STAGE_LABELS[idea.stage],
    index: String(index + 1).padStart(2, "0"),
    tags: idea.tags,
  };
}

export function projectCategory(project: Project): string {
  return project.category || "Project";
}

export function ideaRoom(idea: Idea): string {
  return getRoom(idea.discipline).label;
}
