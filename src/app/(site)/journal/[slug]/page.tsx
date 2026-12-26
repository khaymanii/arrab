import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleDetailView } from "@/components/pages/ArticleDetailView";
import { JsonLd } from "@/components/studio/JsonLd";
import {
  articleReadingTime,
  getArticleBySlug,
  getPublishedArticles,
  getRelatedEntries,
} from "@/lib/content/queries";
import { absoluteUrl } from "@/lib/utils";

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata(props: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Entry not found" };

  return {
    title: article.title,
    description: article.excerpt || article.summary,
    authors: [{ name: article.author }],
    keywords: article.tags,
    alternates: { canonical: `/journal/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt || article.summary,
      url: `/journal/${article.slug}`,
      publishedTime: article.publishedAt || undefined,
      authors: [article.author],
      tags: article.tags,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(article.title)}&label=${encodeURIComponent(article.category)}&kind=studio`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function Page(props: PageProps<"/journal/[slug]">) {
  const { slug } = await props.params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const articles = await getPublishedArticles();
  const index = articles.findIndex((entry) => entry.id === article.id);
  const previous = index > 0 ? articles[index - 1] : undefined;
  const next = index >= 0 && index < articles.length - 1 ? articles[index + 1] : undefined;
  const related = await getRelatedEntries(article, "articles", 3);
  const readingTime = articleReadingTime(article);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.excerpt || article.summary,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          author: { "@type": "Organization", name: article.author },
          publisher: { "@type": "Organization", name: "Arrab" },
          mainEntityOfPage: absoluteUrl(`/journal/${article.slug}`),
          image: absoluteUrl(
            `/api/og?title=${encodeURIComponent(article.title)}&label=${encodeURIComponent(article.category)}&kind=studio`,
          ),
          keywords: article.tags.join(", "),
        }}
      />
      <ArticleDetailView
        article={article}
        related={related}
        previous={previous}
        next={next}
        readingTime={readingTime}
      />
    </>
  );
}
