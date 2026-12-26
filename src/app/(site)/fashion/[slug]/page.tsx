import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectDetailView } from "@/components/pages/ProjectDetailView";
import {
  getProjectBySlug,
  getProjectNeighbours,
  getPublishedProjects,
  getRelatedEntries,
} from "@/lib/content/queries";

const discipline = "fashion" as const;

export async function generateStaticParams() {
  const projects = await getPublishedProjects(discipline);
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/fashion/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await getProjectBySlug(discipline, slug);
  if (!project) return { title: "Collection not found" };

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/fashion/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} — Arrab Fashion`,
      description: project.summary,
      url: `/fashion/${project.slug}`,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(project.title)}&label=${encodeURIComponent(project.category || "Fashion")}&kind=fashion`,
          width: 1200,
          height: 630,
        },
      ],
      publishedTime: project.publishedAt || undefined,
    },
  };
}

export default async function Page(props: PageProps<"/fashion/[slug]">) {
  const { slug } = await props.params;
  const project = await getProjectBySlug(discipline, slug);
  if (!project) notFound();

  const [related, neighbours] = await Promise.all([
    getRelatedEntries(project, "projects", 3),
    getProjectNeighbours(project),
  ]);

  return <ProjectDetailView project={project} related={related} neighbours={neighbours} />;
}
