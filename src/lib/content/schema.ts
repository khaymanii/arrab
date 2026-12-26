import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*  Shared primitives                                                          */
/* -------------------------------------------------------------------------- */

export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export const contentStatusSchema = z.enum(CONTENT_STATUSES);
export type ContentStatus = z.infer<typeof contentStatusSchema>;

export const DISCIPLINES = ["technology", "fashion", "music"] as const;
export const disciplineSchema = z.enum(DISCIPLINES);
export type Discipline = z.infer<typeof disciplineSchema>;

export const IDEA_STAGES = [
  "exploring",
  "researching",
  "conceptualising",
  "prototyping",
  "in-development",
  "completed",
  "archived",
] as const;
export const ideaStageSchema = z.enum(IDEA_STAGES);
export type IdeaStage = z.infer<typeof ideaStageSchema>;

export const ART_KINDS = ["studio", "technology", "fashion", "music", "editorial"] as const;
export const artKindSchema = z.enum(ART_KINDS);
export type ArtKind = z.infer<typeof artKindSchema>;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const safeHref = z.string().min(1).refine(
  (value) =>
    value.startsWith("/") ||
    value.startsWith("#") ||
    value.startsWith("mailto:") ||
    /^https?:\/\//i.test(value),
  { message: "Links must be a path, anchor, mailto: or http(s) URL" },
);

export const linkSchema = z.object({
  label: z.string().min(1),
  href: safeHref,
  kind: z.enum(["live", "source", "listen", "watch", "read", "other"]).default("other"),
});
export type ContentLink = z.infer<typeof linkSchema>;

export const visualSchema = z.object({
  art: artKindSchema.default("studio"),
  seed: z.string().default("arrab"),
  image: z.string().optional().default(""),
  alt: z.string().default(""),
  caption: z.string().optional().default(""),
});
export type Visual = z.infer<typeof visualSchema>;

export const mediaRefSchema = z.object({
  url: z.string().min(1),
  alt: z.string().default(""),
  caption: z.string().optional().default(""),
  kind: z.enum(["image", "video", "audio"]).default("image"),
});
export type MediaRef = z.infer<typeof mediaRefSchema>;

export const creditSchema = z.object({
  role: z.string().default(""),
  name: z.string().default(""),
});
export type Credit = z.infer<typeof creditSchema>;

export const productSchema = z.object({
  name: z.string().default(""),
  description: z.string().default(""),
  image: z.string().optional().default(""),
});
export type Product = z.infer<typeof productSchema>;

const baseEntryShape = {
  id: z.string().min(1),
  slug: z.string().regex(slugPattern, "Use lowercase letters, numbers and hyphens"),
  title: z.string().min(1, "A title is required"),
  subtitle: z.string().default(""),
  summary: z.string().default(""),
  status: contentStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  featuredRank: z.number().int().default(0),
  tags: z.array(z.string()).default([]),
  visual: visualSchema,
  gallery: z.array(mediaRefSchema).default([]),
  body: z.string().default(""),
  links: z.array(linkSchema).default([]),
  relatedIds: z.array(z.string()).default([]),
  sample: z.boolean().default(false),
  publishedAt: z.string().optional().default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
};

/* -------------------------------------------------------------------------- */
/*  Projects — technology, fashion and music share one shape                   */
/* -------------------------------------------------------------------------- */

export const projectSchema = z.object({
  ...baseEntryShape,
  discipline: disciplineSchema,
  phase: ideaStageSchema.default("in-development"),
  category: z.string().default(""),
  year: z.string().default(""),
  role: z.string().default(""),
  collaborators: z.array(z.string()).default([]),
  problem: z.string().default(""),
  concept: z.string().default(""),
  process: z.string().default(""),
  technologies: z.array(z.string()).default([]),
  collectionNumber: z.string().default(""),
  inspiration: z.string().default(""),
  products: z.array(productSchema).default([]),
  releaseInfo: z.string().default(""),
  artist: z.string().default(""),
  credits: z.array(creditSchema).default([]),
  audioUrl: z.string().optional().default(""),
  embedUrl: z.string().optional().default(""),
  streaming: z.array(linkSchema).default([]),
});
export type Project = z.infer<typeof projectSchema>;

/* -------------------------------------------------------------------------- */
/*  Journal                                                                    */
/* -------------------------------------------------------------------------- */

export const articleSchema = z.object({
  ...baseEntryShape,
  excerpt: z.string().default(""),
  author: z.string().default("Arrab Studio"),
  category: z.string().default("Essay"),
  relatedProjectIds: z.array(z.string()).default([]),
  relatedArticleIds: z.array(z.string()).default([]),
});
export type Article = z.infer<typeof articleSchema>;

/* -------------------------------------------------------------------------- */
/*  Archive                                                                    */
/* -------------------------------------------------------------------------- */

export const ideaSchema = z.object({
  ...baseEntryShape,
  discipline: disciplineSchema,
  stage: ideaStageSchema.default("exploring"),
  inspiration: z.string().default(""),
  concept: z.string().default(""),
});
export type Idea = z.infer<typeof ideaSchema>;

export const collaborationSchema = z.object({
  ...baseEntryShape,
  collaborator: z.string().min(1, "Add the collaborator or organisation"),
  disciplines: z.array(disciplineSchema).default([]),
  contribution: z.string().default(""),
  credits: z.array(creditSchema).default([]),
  projectIds: z.array(z.string()).default([]),
  date: z.string().default(""),
});
export type Collaboration = z.infer<typeof collaborationSchema>;

export const achievementSchema = z.object({
  ...baseEntryShape,
  category: z.string().default("Milestone"),
  date: z.string().default(""),
  externalUrl: z.string().optional().default(""),
});
export type Achievement = z.infer<typeof achievementSchema>;

/* -------------------------------------------------------------------------- */
/*  Studio profile                                                             */
/* -------------------------------------------------------------------------- */

export const studioProfileSchema = z.object({
  name: z.string().default("Arrab"),
  tagline: z.string().default("Independent Creative Technology Studio"),
  positioning: z.string().default(
    "An independent creative technology studio exploring the intersection of technology, fashion and music.",
  ),
  intro: z.string().default(""),
  statement: z.string().default(""),
  philosophy: z.array(z.string()).default([]),
  email: z.string().default(""),
  availability: z.string().default(""),
  location: z.string().default(""),
  socials: z.array(linkSchema).default([]),
  seoTitle: z.string().default(""),
  seoDescription: z.string().default(""),
  sampleContent: z.boolean().default(false),
});
export type StudioProfile = z.infer<typeof studioProfileSchema>;

/* -------------------------------------------------------------------------- */
/*  Media                                                                      */
/* -------------------------------------------------------------------------- */

export const mediaAssetSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  name: z.string().default(""),
  alt: z.string().default(""),
  mime: z.string().default(""),
  size: z.number().default(0),
  width: z.number().optional(),
  height: z.number().optional(),
  createdAt: z.string(),
});
export type MediaAsset = z.infer<typeof mediaAssetSchema>;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export type EntryKind = "projects" | "articles" | "ideas" | "collaborations" | "achievements";
export type AnyEntry = Project | Article | Idea | Collaboration | Achievement;

export const COLLECTION_SCHEMAS = {
  projects: projectSchema,
  articles: articleSchema,
  ideas: ideaSchema,
  collaborations: collaborationSchema,
  achievements: achievementSchema,
} satisfies Record<EntryKind, z.ZodTypeAny>;

export const COLLECTION_FILES: Record<EntryKind, string> = {
  projects: "projects.json",
  articles: "articles.json",
  ideas: "ideas.json",
  collaborations: "collaborations.json",
  achievements: "achievements.json",
};

export const ID_PREFIXES: Record<EntryKind, string> = {
  projects: "prj",
  articles: "art",
  ideas: "idea",
  collaborations: "col",
  achievements: "ach",
};

export const KIND_LABELS: Record<EntryKind, string> = {
  projects: "Project",
  articles: "Journal entry",
  ideas: "Idea",
  collaborations: "Collaboration",
  achievements: "Milestone",
};

export function isEntryKind(value: string): value is EntryKind {
  return Object.prototype.hasOwnProperty.call(COLLECTION_SCHEMAS, value);
}

/** A project is a published project only when its publication status allows it. */
export function isPublicEntry(entry: { status: ContentStatus }): boolean {
  return entry.status === "published";
}
