import type { MetadataRoute } from "next";

import {
  getPublishedArticles,
  getPublishedIdeas,
  getPublishedProjects,
} from "@/lib/content/queries";
import { absoluteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, articles, ideas] = await Promise.all([
    getPublishedProjects(),
    getPublishedArticles(),
    getPublishedIdeas(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/technology"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/fashion"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/music"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/journal"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/archive"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/ideas"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/collaborations"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/achievements"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
  ];

  return [
    ...staticRoutes,
    ...projects.map((project) => ({
      url: absoluteUrl(`/${project.discipline}/${project.slug}`),
      lastModified: project.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/journal/${article.slug}`),
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...ideas.map((idea) => ({
      url: absoluteUrl(`/ideas/${idea.slug}`),
      lastModified: idea.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
