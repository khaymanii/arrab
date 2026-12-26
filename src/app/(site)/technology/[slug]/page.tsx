import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectDetailView } from "@/components/pages/ProjectDetailView";
import {
  getProjectBySlug,
  getProjectNeighbours,
  getPublishedProjects,
  getRelatedEntries,
} from "@/lib/content/queries";

const discipline = "technology" as const;

export async function generateStaticParams() {
  const projects = await getPublishedProjects(discipline);
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/technology/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await getProjectBySlug(discipline, slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/technology/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} — Arrab Technology`,
      description: project.summary,
      url: `/technology/${project.slug}`,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(project.title)}&label=${encodeURIComponent(project.category || "Technology")}&kind=technology`,
          width: 1200,
          height: 630,
        },
      ],
      publishedTime: project.publishedAt || undefined,
    },
  };
}

export default async function Page(props: PageProps<"/technology/[slug]">) {
  const { slug } = await props.params;
  const project = await getProjectBySlug(discipline, slug);
  if (!project) notFound();

  const [related, neighbours] = await Promise.all([
    getRelatedEntries(project, "projects", 3),
    getProjectNeighbours(project),
  ]);

  return <ProjectDetailView project={project} related={related} neighbours={neighbours} />;
}
