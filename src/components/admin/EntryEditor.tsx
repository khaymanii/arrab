"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { VisualFrame } from "@/components/studio/VisualFrame";
import type { AnyEntry, ArtKind, EntryKind, MediaAsset } from "@/lib/content/schema";
import { STATUS_LABELS, STAGE_LABELS, ROOMS } from "@/lib/rooms";
import { cn, slugify } from "@/lib/utils";

import {
  Field,
  LinkRows,
  ListInput,
  MediaSelect,
  Notice,
  dangerButton,
  inputClass,
  labelClass,
  smallButton,
  textareaClass,
  type LinkRow,
} from "./fields";

export type EntryOption = {
  id: string;
  kind: EntryKind;
  title: string;
  status: string;
};

type Draft = Record<string, unknown>;
type VisualDraft = { art: string; seed: string; image: string; alt: string; caption: string };
type GalleryRow = { url: string; alt: string; caption: string; kind: string };
type CreditRow = { role: string; name: string };
type ProductRow = { name: string; description: string; image: string };

const KIND_TITLES: Record<EntryKind, string> = {
  projects: "Project",
  articles: "Journal entry",
  ideas: "Idea",
  collaborations: "Collaboration",
  achievements: "Milestone",
};

const KIND_LABELS: Record<EntryKind, string> = {
  projects: "Projects",
  articles: "Journal",
  ideas: "Ideas",
  collaborations: "Collaborations",
  achievements: "Milestones",
};

const ART_KINDS: ArtKind[] = ["studio", "technology", "fashion", "music", "editorial"];

const BASE_DEFAULTS: Draft = {
  title: "",
  slug: "",
  subtitle: "",
  summary: "",
  status: "draft",
  featured: false,
  featuredRank: 0,
  tags: [],
  visual: { art: "studio", seed: "", image: "", alt: "", caption: "" },
  gallery: [],
  body: "",
  links: [],
  relatedIds: [],
  sample: false,
  publishedAt: "",
};

const KIND_DEFAULTS: Record<EntryKind, Draft> = {
  projects: {
    discipline: "technology",
    phase: "in-development",
    category: "",
    year: String(new Date().getFullYear()),
    role: "",
    collaborators: [],
    problem: "",
    concept: "",
    process: "",
    technologies: [],
    collectionNumber: "",
    inspiration: "",
    products: [],
    releaseInfo: "",
    artist: "",
    credits: [],
    audioUrl: "",
    embedUrl: "",
    streaming: [],
  },
  articles: {
    excerpt: "",
    author: "Arrab Studio",
    category: "Essay",
    relatedProjectIds: [],
    relatedArticleIds: [],
  },
  ideas: {
    discipline: "technology",
    stage: "exploring",
    inspiration: "",
    concept: "",
  },
  collaborations: {
    collaborator: "",
    disciplines: [],
    contribution: "",
    credits: [],
    projectIds: [],
    date: "",
  },
  achievements: {
    category: "Milestone",
    date: "",
    externalUrl: "",
  },
};

function defaultArt(kind: EntryKind, discipline: string): ArtKind {
  if (kind === "articles") return "editorial";
  if (kind === "projects" || kind === "ideas") return (discipline as ArtKind) || "technology";
  return "studio";
}

function asList<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function Panel({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border border-line bg-paper-2/25", className)}>
      <header className="border-b border-line px-4 py-3">
        <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink">{title}</h2>
        {description ? <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-3">{description}</p> : null}
      </header>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

export function EntryEditor({
  kind,
  entry,
  media,
  entries,
}: {
  kind: EntryKind;
  entry?: AnyEntry;
  media: MediaAsset[];
  entries: EntryOption[];
}) {
  const router = useRouter();
  const isNew = !entry;

  const [draft, setDraft] = useState<Draft>(() => {
    const incoming = (entry ?? {}) as Draft;
    const merged = { ...BASE_DEFAULTS, ...KIND_DEFAULTS[kind], ...incoming };
    const incomingVisual = (incoming.visual ?? {}) as Partial<VisualDraft>;
    const visualDraft = { ...(BASE_DEFAULTS.visual as VisualDraft), ...incomingVisual };
    if (!incoming.visual) {
      visualDraft.art = defaultArt(kind, String(merged.discipline ?? "technology"));
    }
    return {
      ...merged,
      visual: visualDraft,
      tags: asList<string>(merged.tags),
      gallery: asList<GalleryRow>(merged.gallery),
      links: asList<LinkRow>(merged.links),
      relatedIds: asList<string>(merged.relatedIds),
      streaming: asList<LinkRow>(merged.streaming),
      credits: asList<CreditRow>(merged.credits),
      products: asList<ProductRow>(merged.products),
      collaborators: asList<string>(merged.collaborators),
      technologies: asList<string>(merged.technologies),
      disciplines: asList<string>(merged.disciplines),
    };
  });

  const [slugTouched, setSlugTouched] = useState(Boolean(entry?.slug));
  const [savedId, setSavedId] = useState(entry?.id ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<Array<{ field: string; message: string }>>([]);
  const [status, setStatus] = useState<"idle" | "saved">("idle");

  const visual = (draft.visual ?? {}) as VisualDraft;
  const text = (key: string) => (draft[key] == null ? "" : String(draft[key]));
  const bool = (key: string) => Boolean(draft[key]);
  const list = <T,>(key: string) => asList<T>(draft[key]);

  const discipline = text("discipline") || "technology";
  const room = ROOMS.find((item) => item.key === discipline) ?? ROOMS[0];

  const relatedChoices = useMemo(
    () => entries.filter((item) => item.id !== savedId),
    [entries, savedId],
  );

  function update(key: string, value: unknown) {
    setDraft((current) => ({ ...current, [key]: value }));
    setStatus("idle");
  }

  function updateVisual(patch: Partial<VisualDraft>) {
    setDraft((current) => ({
      ...current,
      visual: { ...(current.visual as VisualDraft), ...patch },
    }));
    setStatus("idle");
  }

  function toggleRelated(id: string) {
    const current = list<string>("relatedIds");
    update(
      "relatedIds",
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  const publicHref = (() => {
    if (text("status") !== "published") return null;
    const slug = text("slug");
    if (!slug) return null;
    if (kind === "projects") return `/${discipline}/${slug}`;
    if (kind === "articles") return `/journal/${slug}`;
    if (kind === "ideas") return `/ideas/${slug}`;
    if (kind === "collaborations") return `/collaborations#${slug}`;
    return `/achievements#${slug}`;
  })();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setIssues([]);

    const slug = text("slug").trim() || slugify(text("title"));
    const seed = visual.seed.trim() || slug || "arrab";

    const cleanLinks = (key: string) =>
      list<LinkRow>(key).filter((link) => link.href.trim() && link.label.trim());

    const payload: Draft = {
      ...draft,
      slug,
      visual: { ...visual, seed },
      tags: list<string>("tags").filter(Boolean),
      gallery: list<GalleryRow>("gallery").filter((item) => item.url.trim()),
      links: cleanLinks("links"),
      streaming: cleanLinks("streaming"),
      relatedIds: list<string>("relatedIds"),
      credits: list<CreditRow>("credits").filter((credit) => credit.role.trim() || credit.name.trim()),
      products: list<ProductRow>("products").filter((product) => product.name.trim() || product.description.trim()),
      collaborators: list<string>("collaborators").filter(Boolean),
      technologies: list<string>("technologies").filter(Boolean),
    };

    if (!slug) {
      setError("Add a title or slug before saving.");
      setPending(false);
      return;
    }

    try {
      const response = await fetch(
        isNew && !savedId ? `/api/admin/entries/${kind}` : `/api/admin/entries/${kind}/${savedId}`,
        {
          method: isNew && !savedId ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        issues?: Array<{ field: string; message: string }>;
        entry?: AnyEntry;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not save this entry.");
        setIssues(data.issues ?? []);
        setPending(false);
        return;
      }

      const nextId = data.entry?.id ?? savedId;
      if (data.entry) {
        setDraft((current) => ({ ...current, slug: data.entry?.slug ?? current.slug, visual: data.entry?.visual ?? current.visual }));
      }
      setSavedId(nextId);
      setSlugTouched(true);
      setStatus("saved");
      setPending(false);

      if (isNew && nextId) {
        router.replace(`/admin/${kind}/${nextId}`);
      }
      router.refresh();
    } catch {
      setError("The save did not reach the server. Check your connection and try again.");
      setPending(false);
    }
  }

  async function onDelete() {
    if (!savedId) return;
    if (!window.confirm(`Delete “${text("title") || "this entry"}”? This cannot be undone.`)) return;

    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/entries/${kind}/${savedId}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Could not delete this entry.");
        setPending(false);
        return;
      }
      router.push(`/admin/${kind}`);
      router.refresh();
    } catch {
      setError("The delete did not reach the server. Try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/admin/${kind}`} className="eyebrow-sm link-line text-ink-3 hover:text-ink">
              ← {KIND_LABELS[kind]}
            </Link>
            {entry?.sample ? (
              <span className="border border-signal/50 px-2 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-signal">
                Sample
              </span>
            ) : null}
          </div>
          <h1 className="display mt-3 max-w-2xl truncate text-[clamp(1.9rem,4vw,3rem)]">
            {text("title") || `New ${KIND_TITLES[kind].toLowerCase()}`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedId ? (
            <Link href={`/preview/${kind}/${savedId}`} target="_blank" className="btn btn-ghost">
              Preview
            </Link>
          ) : null}
          {publicHref ? (
            <Link href={publicHref} target="_blank" className="btn btn-ghost">
              View live ↗
            </Link>
          ) : null}
          <button type="submit" disabled={pending} className="btn disabled:cursor-wait disabled:opacity-60">
            {pending ? "Saving…" : isNew && !savedId ? "Create file" : "Save changes"}
          </button>
        </div>
      </header>

      {error ? (
        <div className="mt-4 space-y-2">
          <Notice tone="error">{error}</Notice>
          {issues.length > 1 ? (
            <ul className="border border-line bg-paper-2/50 px-4 py-3 text-[0.75rem] text-ink-2">
              {issues.map((issue, index) => (
                <li key={`${issue.field}-${index}`} className="flex gap-3 py-0.5">
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.08em] text-ink-3">{issue.field}</span>
                  <span>{issue.message}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : status === "saved" ? (
        <div className="mt-4">
          <Notice tone="success">Saved. The public site has been refreshed.</Notice>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <div className="space-y-6">
          <Panel title="Story" description="The title and copy shown across the site. Body supports Markdown.">
            <Field label="Title">
              <input
                className={inputClass}
                value={text("title")}
                required
                onChange={(event) => {
                  const value = event.target.value;
                  setDraft((current) => ({
                    ...current,
                    title: value,
                    ...(slugTouched ? {} : { slug: slugify(value) }),
                  }));
                  setStatus("idle");
                }}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Slug" hint="Lowercase, hyphens">
                <input
                  className={`${inputClass} font-mono text-[0.78rem]`}
                  value={text("slug")}
                  onChange={(event) => {
                    setSlugTouched(true);
                    update("slug", slugify(event.target.value));
                  }}
                />
              </Field>
              <Field label="Published date" hint="Used for ordering">
                <input
                  type="date"
                  className={inputClass}
                  value={text("publishedAt").slice(0, 10)}
                  onChange={(event) => update("publishedAt", event.target.value)}
                />
              </Field>
            </div>

            <Field label="Subtitle" hint="Optional">
              <input className={inputClass} value={text("subtitle")} onChange={(event) => update("subtitle", event.target.value)} />
            </Field>

            <Field label="Summary" hint="One or two sentences">
              <textarea
                className={textareaClass}
                rows={3}
                value={text("summary")}
                onChange={(event) => update("summary", event.target.value)}
              />
            </Field>

            <Field label="Body" hint="Markdown">
              <textarea
                className={`${textareaClass} min-h-72 font-mono text-[0.78rem]`}
                rows={18}
                value={text("body")}
                onChange={(event) => update("body", event.target.value)}
              />
            </Field>
          </Panel>

          {kind === "projects" ? (
            <>
              <Panel title="Project file" description="Shared details for all three rooms.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Room">
                    <select
                      className={inputClass}
                      value={discipline}
                      onChange={(event) => {
                        const next = event.target.value;
                        const currentArt = visual.art;
                        setDraft((current) => ({
                          ...current,
                          discipline: next,
                          ...(currentArt === "technology" || currentArt === "fashion" || currentArt === "music"
                            ? { visual: { ...(current.visual as VisualDraft), art: next } }
                            : {}),
                        }));
                        setStatus("idle");
                      }}
                    >
                      {ROOMS.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Phase">
                    <select className={inputClass} value={text("phase")} onChange={(event) => update("phase", event.target.value)}>
                      {Object.entries(STAGE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Category">
                    <input
                      className={inputClass}
                      list="room-categories"
                      value={text("category")}
                      onChange={(event) => update("category", event.target.value)}
                    />
                    <datalist id="room-categories">
                      {room.categories.map((category) => (
                        <option key={category} value={category} />
                      ))}
                    </datalist>
                  </Field>
                  <Field label="Year">
                    <input className={inputClass} value={text("year")} onChange={(event) => update("year", event.target.value)} />
                  </Field>
                  <Field label="Role">
                    <input className={inputClass} value={text("role")} onChange={(event) => update("role", event.target.value)} />
                  </Field>
                  {discipline === "fashion" ? (
                    <Field label="Collection number">
                      <input
                        className={inputClass}
                        value={text("collectionNumber")}
                        onChange={(event) => update("collectionNumber", event.target.value)}
                      />
                    </Field>
                  ) : null}
                </div>

                <Field label="Collaborators" hint="Comma separated">
                  <ListInput value={list<string>("collaborators")} onChange={(next) => update("collaborators", next)} />
                </Field>
              </Panel>

              {discipline === "technology" ? (
                <Panel title="Technology room fields">
                  <Field label="Problem / inspiration">
                    <textarea className={textareaClass} rows={4} value={text("problem")} onChange={(event) => update("problem", event.target.value)} />
                  </Field>
                  <Field label="Concept">
                    <textarea className={textareaClass} rows={4} value={text("concept")} onChange={(event) => update("concept", event.target.value)} />
                  </Field>
                  <Field label="Process">
                    <textarea className={textareaClass} rows={4} value={text("process")} onChange={(event) => update("process", event.target.value)} />
                  </Field>
                  <Field label="Built with" hint="Comma separated">
                    <ListInput value={list<string>("technologies")} onChange={(next) => update("technologies", next)} />
                  </Field>
                </Panel>
              ) : null}

              {discipline === "fashion" ? (
                <Panel title="Fashion room fields" description="Pieces in this collection or study.">
                  <Field label="Inspiration">
                    <textarea className={textareaClass} rows={4} value={text("inspiration")} onChange={(event) => update("inspiration", event.target.value)} />
                  </Field>
                  <Field label="Release information">
                    <textarea className={textareaClass} rows={3} value={text("releaseInfo")} onChange={(event) => update("releaseInfo", event.target.value)} />
                  </Field>

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className={labelClass}>Pieces</span>
                      <button
                        type="button"
                        className={smallButton}
                        onClick={() => update("products", [...list<ProductRow>("products"), { name: "", description: "", image: "" }])}
                      >
                        + Add piece
                      </button>
                    </div>
                    <div className="mt-2 space-y-3">
                      {list<ProductRow>("products").map((product, index) => (
                        <div key={index} className="space-y-2 border border-line bg-paper p-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3">
                              Piece {String(index + 1).padStart(2, "0")}
                            </span>
                            <button
                              type="button"
                              className={dangerButton}
                              onClick={() => update("products", list<ProductRow>("products").filter((_, rowIndex) => rowIndex !== index))}
                            >
                              Remove
                            </button>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              aria-label="Piece name"
                              className={inputClass}
                              placeholder="Name"
                              value={product.name}
                              onChange={(event) =>
                                update(
                                  "products",
                                  list<ProductRow>("products").map((row, rowIndex) =>
                                    rowIndex === index ? { ...row, name: event.target.value } : row,
                                  ),
                                )
                              }
                            />
                            <div className="flex gap-2">
                              <input
                                aria-label="Piece image URL"
                                className={inputClass}
                                placeholder="/uploads/…"
                                value={product.image}
                                onChange={(event) =>
                                  update(
                                    "products",
                                    list<ProductRow>("products").map((row, rowIndex) =>
                                      rowIndex === index ? { ...row, image: event.target.value } : row,
                                    ),
                                  )
                                }
                              />
                              <MediaSelect
                                media={media}
                                label="Library"
                                onSelect={(url) =>
                                  update(
                                    "products",
                                    list<ProductRow>("products").map((row, rowIndex) =>
                                      rowIndex === index ? { ...row, image: url } : row,
                                    ),
                                  )
                                }
                              />
                            </div>
                          </div>
                          <textarea
                            aria-label="Piece description"
                            className={textareaClass}
                            rows={2}
                            placeholder="Description"
                            value={product.description}
                            onChange={(event) =>
                              update(
                                "products",
                                list<ProductRow>("products").map((row, rowIndex) =>
                                  rowIndex === index ? { ...row, description: event.target.value } : row,
                                ),
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </Panel>
              ) : null}

              {discipline === "music" ? (
                <Panel title="Music room fields">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Artist / project name">
                      <input className={inputClass} value={text("artist")} onChange={(event) => update("artist", event.target.value)} />
                    </Field>
                    <Field label="Audio URL" hint="MP3, WAV or uploaded file">
                      <div className="flex gap-2">
                        <input className={inputClass} value={text("audioUrl")} onChange={(event) => update("audioUrl", event.target.value)} />
                        <MediaSelect media={media} label="Library" onSelect={(url) => update("audioUrl", url)} />
                      </div>
                    </Field>
                  </div>
                  <Field label="Video embed URL" hint="YouTube or Vimeo">
                    <input className={inputClass} value={text("embedUrl")} onChange={(event) => update("embedUrl", event.target.value)} />
                  </Field>
                  <Field label="Release information">
                    <textarea className={textareaClass} rows={3} value={text("releaseInfo")} onChange={(event) => update("releaseInfo", event.target.value)} />
                  </Field>

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className={labelClass}>Credits</span>
                      <button
                        type="button"
                        className={smallButton}
                        onClick={() => update("credits", [...list<CreditRow>("credits"), { role: "", name: "" }])}
                      >
                        + Add credit
                      </button>
                    </div>
                    <div className="mt-2 space-y-2">
                      {list<CreditRow>("credits").map((credit, index) => (
                        <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_2.25rem]">
                          <input
                            aria-label="Credit role"
                            className={inputClass}
                            placeholder="Role"
                            value={credit.role}
                            onChange={(event) =>
                              update(
                                "credits",
                                list<CreditRow>("credits").map((row, rowIndex) =>
                                  rowIndex === index ? { ...row, role: event.target.value } : row,
                                ),
                              )
                            }
                          />
                          <input
                            aria-label="Credit name"
                            className={inputClass}
                            placeholder="Name"
                            value={credit.name}
                            onChange={(event) =>
                              update(
                                "credits",
                                list<CreditRow>("credits").map((row, rowIndex) =>
                                  rowIndex === index ? { ...row, name: event.target.value } : row,
                                ),
                              )
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Remove credit ${index + 1}`}
                            className="border border-line px-2 text-ink-3 transition-colors hover:border-signal hover:text-signal"
                            onClick={() => update("credits", list<CreditRow>("credits").filter((_, rowIndex) => rowIndex !== index))}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Field label="Streaming links">
                    <LinkRows value={list<LinkRow>("streaming")} onChange={(next) => update("streaming", next)} />
                  </Field>
                </Panel>
              ) : null}
            </>
          ) : null}

          {kind === "articles" ? (
            <Panel title="Journal details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Author">
                  <input className={inputClass} value={text("author")} onChange={(event) => update("author", event.target.value)} />
                </Field>
                <Field label="Category">
                  <input className={inputClass} value={text("category")} onChange={(event) => update("category", event.target.value)} />
                </Field>
              </div>
              <Field label="Standfirst / excerpt" hint="Shown above the article">
                <textarea className={textareaClass} rows={4} value={text("excerpt")} onChange={(event) => update("excerpt", event.target.value)} />
              </Field>
            </Panel>
          ) : null}

          {kind === "ideas" ? (
            <Panel title="Idea file">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Room">
                  <select
                    className={inputClass}
                    value={discipline}
                    onChange={(event) => {
                      const next = event.target.value;
                      const currentArt = visual.art;
                      setDraft((current) => ({
                        ...current,
                        discipline: next,
                        ...(currentArt === "technology" || currentArt === "fashion" || currentArt === "music"
                          ? { visual: { ...(current.visual as VisualDraft), art: next } }
                          : {}),
                      }));
                      setStatus("idle");
                    }}
                  >
                    {ROOMS.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Stage">
                  <select className={inputClass} value={text("stage")} onChange={(event) => update("stage", event.target.value)}>
                    {Object.entries(STAGE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Inspiration">
                <textarea className={textareaClass} rows={4} value={text("inspiration")} onChange={(event) => update("inspiration", event.target.value)} />
              </Field>
              <Field label="Concept">
                <textarea className={textareaClass} rows={4} value={text("concept")} onChange={(event) => update("concept", event.target.value)} />
              </Field>
            </Panel>
          ) : null}

          {kind === "collaborations" ? (
            <Panel title="Collaboration details">
              <Field label="Collaborator or organisation">
                <input className={inputClass} value={text("collaborator")} onChange={(event) => update("collaborator", event.target.value)} />
              </Field>
              <div>
                <span className={labelClass}>Rooms involved</span>
                <div className="mt-2 flex flex-wrap gap-3">
                  {ROOMS.map((item) => {
                    const selected = list<string>("disciplines").includes(item.key);
                    return (
                      <label key={item.key} className="flex items-center gap-2 text-[0.8rem] text-ink-2">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => {
                            const current = list<string>("disciplines");
                            update(
                              "disciplines",
                              selected ? current.filter((value) => value !== item.key) : [...current, item.key],
                            );
                          }}
                        />
                        {item.label}
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date">
                  <input type="date" className={inputClass} value={text("date").slice(0, 10)} onChange={(event) => update("date", event.target.value)} />
                </Field>
              </div>
              <Field label="Contribution">
                <textarea className={textareaClass} rows={4} value={text("contribution")} onChange={(event) => update("contribution", event.target.value)} />
              </Field>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className={labelClass}>Credits</span>
                  <button
                    type="button"
                    className={smallButton}
                    onClick={() => update("credits", [...list<CreditRow>("credits"), { role: "", name: "" }])}
                  >
                    + Add credit
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {list<CreditRow>("credits").map((credit, index) => (
                    <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_2.25rem]">
                      <input
                        aria-label="Credit role"
                        className={inputClass}
                        placeholder="Role"
                        value={credit.role}
                        onChange={(event) =>
                          update(
                            "credits",
                            list<CreditRow>("credits").map((row, rowIndex) =>
                              rowIndex === index ? { ...row, role: event.target.value } : row,
                            ),
                          )
                        }
                      />
                      <input
                        aria-label="Credit name"
                        className={inputClass}
                        placeholder="Name"
                        value={credit.name}
                        onChange={(event) =>
                          update(
                            "credits",
                            list<CreditRow>("credits").map((row, rowIndex) =>
                              rowIndex === index ? { ...row, name: event.target.value } : row,
                            ),
                          )
                        }
                      />
                      <button
                        type="button"
                        aria-label={`Remove credit ${index + 1}`}
                        className="border border-line px-2 text-ink-3 transition-colors hover:border-signal hover:text-signal"
                        onClick={() => update("credits", list<CreditRow>("credits").filter((_, rowIndex) => rowIndex !== index))}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          ) : null}

          {kind === "achievements" ? (
            <Panel title="Milestone details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category">
                  <input className={inputClass} value={text("category")} onChange={(event) => update("category", event.target.value)} />
                </Field>
                <Field label="Date">
                  <input type="date" className={inputClass} value={text("date").slice(0, 10)} onChange={(event) => update("date", event.target.value)} />
                </Field>
              </div>
              <Field label="External link" hint="Optional">
                <input className={inputClass} placeholder="https://" value={text("externalUrl")} onChange={(event) => update("externalUrl", event.target.value)} />
              </Field>
            </Panel>
          ) : null}

          <Panel title="Gallery" description="Images, video or audio that support this file.">
            <div className="space-y-3">
              {list<GalleryRow>("gallery").map((item, index) => (
                <div key={index} className="space-y-2 border border-line bg-paper p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3">
                      Item {String(index + 1).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      className={dangerButton}
                      onClick={() => update("gallery", list<GalleryRow>("gallery").filter((_, rowIndex) => rowIndex !== index))}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      aria-label="Gallery URL"
                      className={inputClass}
                      placeholder="/uploads/…"
                      value={item.url}
                      onChange={(event) =>
                        update(
                          "gallery",
                          list<GalleryRow>("gallery").map((row, rowIndex) =>
                            rowIndex === index ? { ...row, url: event.target.value } : row,
                          ),
                        )
                      }
                    />
                    <MediaSelect
                      media={media}
                      label="Library"
                      onSelect={(url) =>
                        update(
                          "gallery",
                          list<GalleryRow>("gallery").map((row, rowIndex) =>
                            rowIndex === index ? { ...row, url } : row,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      aria-label="Gallery alt text"
                      className={inputClass}
                      placeholder="Alt text"
                      value={item.alt}
                      onChange={(event) =>
                        update(
                          "gallery",
                          list<GalleryRow>("gallery").map((row, rowIndex) =>
                            rowIndex === index ? { ...row, alt: event.target.value } : row,
                          ),
                        )
                      }
                    />
                    <select
                      aria-label="Gallery media kind"
                      className={inputClass}
                      value={item.kind || "image"}
                      onChange={(event) =>
                        update(
                          "gallery",
                          list<GalleryRow>("gallery").map((row, rowIndex) =>
                            rowIndex === index ? { ...row, kind: event.target.value } : row,
                          ),
                        )
                      }
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                      <option value="audio">Audio</option>
                    </select>
                  </div>
                  <input
                    aria-label="Gallery caption"
                    className={inputClass}
                    placeholder="Caption (optional)"
                    value={item.caption}
                    onChange={(event) =>
                      update(
                        "gallery",
                        list<GalleryRow>("gallery").map((row, rowIndex) =>
                          rowIndex === index ? { ...row, caption: event.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
              ))}
              <button
                type="button"
                className={smallButton}
                onClick={() => update("gallery", [...list<GalleryRow>("gallery"), { url: "", alt: "", caption: "", kind: "image" }])}
              >
                + Add gallery item
              </button>
            </div>
          </Panel>

          <Panel title="Links" description="Live project, source, listening or reading links.">
            <LinkRows value={list<LinkRow>("links")} onChange={(next) => update("links", next)} media={media} />
          </Panel>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6">
          <Panel title="Artwork">
            <VisualFrame
              visual={{
                art: (visual.art as ArtKind) || "studio",
                seed: visual.seed || text("slug") || "arrab",
                image: visual.image,
                alt: visual.alt,
                caption: visual.caption,
              }}
              className="aspect-[4/5] w-full border border-line"
              sizes="320px"
            />
            <div className="grid gap-3">
              <Field label="Artwork style">
                <select className={inputClass} value={visual.art || "studio"} onChange={(event) => updateVisual({ art: event.target.value })}>
                  {ART_KINDS.map((art) => (
                    <option key={art} value={art}>
                      {art}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Seed" hint="Changes the generated pattern">
                <div className="flex gap-2">
                  <input
                    className={`${inputClass} font-mono text-[0.75rem]`}
                    value={visual.seed}
                    placeholder="Defaults to the slug"
                    onChange={(event) => updateVisual({ seed: event.target.value })}
                  />
                  <button
                    type="button"
                    className={smallButton}
                    onClick={() => updateVisual({ seed: `${slugify(text("slug") || text("title") || "arrab")}-${Math.random().toString(36).slice(2, 6)}` })}
                  >
                    Shuffle
                  </button>
                </div>
              </Field>
              <Field label="Image URL" hint="Overrides the artwork">
                <div className="flex gap-2">
                  <input className={inputClass} value={visual.image} placeholder="/uploads/…" onChange={(event) => updateVisual({ image: event.target.value })} />
                  <MediaSelect media={media} label="Library" onSelect={(url) => updateVisual({ image: url })} />
                </div>
              </Field>
              <Field label="Alt text" hint="Describe the image">
                <input className={inputClass} value={visual.alt} onChange={(event) => updateVisual({ alt: event.target.value })} />
              </Field>
              <Field label="Caption">
                <input className={inputClass} value={visual.caption} onChange={(event) => updateVisual({ caption: event.target.value })} />
              </Field>
            </div>
          </Panel>

          <Panel title="Publishing">
            <Field label="Status">
              <select className={inputClass} value={text("status")} onChange={(event) => update("status", event.target.value)}>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <label className="flex items-start gap-2.5 text-[0.8rem] text-ink-2">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={bool("featured")}
                onChange={(event) => update("featured", event.target.checked)}
              />
              <span>
                Feature on the homepage
                <span className="block text-[0.68rem] leading-relaxed text-ink-3">Featured files are ordered by rank, then date.</span>
              </span>
            </label>
            <Field label="Feature rank" hint="Lower comes first">
              <input
                type="number"
                className={inputClass}
                value={Number(draft.featuredRank ?? 0)}
                onChange={(event) => update("featuredRank", Number(event.target.value) || 0)}
              />
            </Field>
            <label className="flex items-start gap-2.5 text-[0.8rem] text-ink-2">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={bool("sample")}
                onChange={(event) => update("sample", event.target.checked)}
              />
              <span>
                Sample content
                <span className="block text-[0.68rem] leading-relaxed text-ink-3">Marks placeholder copy so it can be cleaned up later.</span>
              </span>
            </label>
          </Panel>

          <Panel title="Tags">
            <Field label="Tags" hint="Comma separated">
              <ListInput value={list<string>("tags")} onChange={(next) => update("tags", next)} />
            </Field>
          </Panel>

          <Panel title="Connections" description="Link this file to others so they appear as related work.">
            {relatedChoices.length === 0 ? (
              <p className="text-[0.78rem] text-ink-3">Other files will appear here once you create them.</p>
            ) : (
              <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                {relatedChoices.map((item) => (
                  <label key={`${item.kind}-${item.id}`} className="flex items-start gap-2.5 py-1 text-[0.78rem] text-ink-2">
                    <input
                      type="checkbox"
                      className="mt-0.5"
                      checked={list<string>("relatedIds").includes(item.id)}
                      onChange={() => toggleRelated(item.id)}
                    />
                    <span className="min-w-0">
                      <span className="block truncate">{item.title}</span>
                      <span className="block font-mono text-[0.52rem] uppercase tracking-[0.1em] text-ink-3">
                        {KIND_LABELS[item.kind]} · {item.status}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </Panel>

          {savedId ? (
            <div className="border border-line p-4">
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3">Danger zone</p>
              <p className="mt-2 text-[0.72rem] leading-relaxed text-ink-3">
                Deleting removes this file from the public site immediately.
              </p>
              <button type="button" onClick={onDelete} disabled={pending} className={`${dangerButton} mt-3 w-full disabled:opacity-50`}>
                Delete {KIND_TITLES[kind].toLowerCase()}
              </button>
            </div>
          ) : null}
        </aside>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <Link href={`/admin/${kind}`} className="eyebrow-sm link-line text-ink-3 hover:text-ink">
          ← Back to {KIND_LABELS[kind].toLowerCase()}
        </Link>
        <button type="submit" disabled={pending} className="btn disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : isNew && !savedId ? "Create file" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
