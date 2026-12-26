import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IdeaDetailView } from "@/components/pages/IdeaDetailView";
import { JsonLd } from "@/components/studio/JsonLd";
import {
  getIdeaBySlug,
  getPublishedIdeas,
  getRelatedEntries,
} from "@/lib/content/queries";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";
import { absoluteUrl } from "@/lib/utils";

export async function generateStaticParams() {
  const ideas = await getPublishedIdeas();
  return ideas.map((idea) => ({ slug: idea.slug }));
}

export async function generateMetadata(props: PageProps<"/ideas/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const idea = await getIdeaBySlug(slug);
  if (!idea) return { title: "Idea not found" };

  return {
    title: idea.title,
    description: idea.summary,
    keywords: idea.tags,
    alternates: { canonical: `/ideas/${idea.slug}` },
    openGraph: {
      type: "article",
      title: `${idea.title} — Arrab Ideas`,
      description: idea.summary,
      url: `/ideas/${idea.slug}`,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(idea.title)}&label=${encodeURIComponent(`${STAGE_LABELS[idea.stage]} — ${getRoom(idea.discipline).label}`)}&kind=studio`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function Page(props: PageProps<"/ideas/[slug]">) {
  const { slug } = await props.params;
  const idea = await getIdeaBySlug(slug);
  if (!idea) notFound();

  const related = await getRelatedEntries(idea, "ideas", 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: idea.title,
          description: idea.summary,
          dateCreated: idea.createdAt,
          dateModified: idea.updatedAt,
          genre: getRoom(idea.discipline).label,
          keywords: idea.tags.join(", "),
          url: absoluteUrl(`/ideas/${idea.slug}`),
          creator: { "@type": "Organization", name: "Arrab" },
        }}
      />
      <IdeaDetailView idea={idea} related={related} />
    </>
  );
}
