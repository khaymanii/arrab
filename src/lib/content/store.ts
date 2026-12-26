import "server-only";

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import {
  COLLECTION_FILES,
  COLLECTION_SCHEMAS,
  ID_PREFIXES,
  type Achievement,
  type AnyEntry,
  type Article,
  type Collaboration,
  type ContentStatus,
  type EntryKind,
  type Idea,
  type MediaAsset,
  type Project,
  type StudioProfile,
  collaborationSchema,
  mediaAssetSchema,
  studioProfileSchema,
} from "./schema";

/* -------------------------------------------------------------------------- */
/*  Paths                                                                      */
/* -------------------------------------------------------------------------- */

const CONTENT_DIR = process.env.CONTENT_DIR
  ? path.resolve(process.env.CONTENT_DIR)
  : path.join(process.cwd(), "content");

export const PUBLIC_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

function contentPath(file: string) {
  return path.join(CONTENT_DIR, file);
}

/* -------------------------------------------------------------------------- */
/*  Small serialised write queue                                               */
/* -------------------------------------------------------------------------- */

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(operation: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(operation, operation);
  writeQueue = run.catch(() => undefined);
  return run;
}

async function writeJsonAtomic(file: string, value: unknown) {
  await fs.mkdir(CONTENT_DIR, { recursive: true });
  const target = contentPath(file);
  const temp = path.join(CONTENT_DIR, `.${path.basename(file)}.${randomUUID()}.tmp`);
  const payload = `${JSON.stringify(value, null, 2)}\n`;
  await fs.writeFile(temp, payload, "utf8");
  try {
    await fs.rename(temp, target);
  } catch {
    await fs.writeFile(target, payload, "utf8");
    await fs.rm(temp, { force: true });
  }
}

async function readJson(file: string): Promise<unknown> {
  try {
    const raw = await fs.readFile(contentPath(file), "utf8");
    return JSON.parse(raw) as unknown;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw new Error(`Could not read content file "${file}".`, { cause: error });
  }
}

/* -------------------------------------------------------------------------- */
/*  Reads                                                                      */
/* -------------------------------------------------------------------------- */

export async function getProfile(): Promise<StudioProfile> {
  const raw = await readJson("profile.json");
  const result = studioProfileSchema.safeParse(raw ?? {});
  if (!result.success) {
    throw new Error(`Invalid studio profile: ${result.error.message}`);
  }
  return result.data;
}

export async function getAllEntries<K extends EntryKind>(
  kind: K,
): Promise<
  K extends "projects"
    ? Project[]
    : K extends "articles"
      ? Article[]
      : K extends "ideas"
        ? Idea[]
        : K extends "collaborations"
          ? Collaboration[]
          : Achievement[]
> {
  const raw = await readJson(COLLECTION_FILES[kind]);
  if (raw === null) return [] as never;
  const parsed = COLLECTION_SCHEMAS[kind].array().safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Invalid content in ${COLLECTION_FILES[kind]}: ${parsed.error.message}`);
  }
  return parsed.data as never;
}

export async function getEntriesByStatus<K extends EntryKind>(
  kind: K,
  statuses: ContentStatus[],
): Promise<Awaited<ReturnType<typeof getAllEntries<K>>>> {
  const entries = await getAllEntries(kind);
  return entries.filter((entry) => statuses.includes(entry.status)) as never;
}

export async function getMedia(): Promise<MediaAsset[]> {
  const raw = await readJson("media.json");
  if (raw === null) return [];
  const parsed = mediaAssetSchema.array().safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Invalid media index: ${parsed.error.message}`);
  }
  return parsed.data;
}

/* -------------------------------------------------------------------------- */
/*  Writes                                                                     */
/* -------------------------------------------------------------------------- */

export async function saveProfile(input: Partial<StudioProfile>): Promise<StudioProfile> {
  return enqueueWrite(async () => {
    const current = await getProfile();
    const parsed = studioProfileSchema.parse({ ...current, ...input });
    await writeJsonAtomic("profile.json", parsed);
    return parsed;
  });
}

export async function createEntry<K extends EntryKind>(
  kind: K,
  input: Record<string, unknown>,
): Promise<
  K extends "projects"
    ? Project
    : K extends "articles"
      ? Article
      : K extends "ideas"
        ? Idea
        : K extends "collaborations"
          ? Collaboration
          : Achievement
> {
  return enqueueWrite(async () => {
    const entries = await getAllEntries(kind);
    const now = new Date().toISOString();
    const id = `${ID_PREFIXES[kind]}_${randomUUID().replaceAll("-", "").slice(0, 10)}`;
    const publishedAt =
      input.status === "published" && !input.publishedAt
        ? now.slice(0, 10)
        : (input.publishedAt as string | undefined);

    const candidate = {
      ...input,
      id,
      slug: String(input.slug ?? "").trim(),
      publishedAt: publishedAt ?? "",
      createdAt: now,
      updatedAt: now,
    };

    const entry = COLLECTION_SCHEMAS[kind].parse(candidate) as AnyEntry;

    if (entries.some((existing) => existing.slug === entry.slug)) {
      throw new ContentConflictError(`The slug "${entry.slug}" is already in use.`);
    }

    entries.push(entry as never);
    await writeJsonAtomic(COLLECTION_FILES[kind], entries);
    return entry as never;
  });
}

export async function updateEntry<K extends EntryKind>(
  kind: K,
  id: string,
  input: Record<string, unknown>,
): Promise<
  K extends "projects"
    ? Project
    : K extends "articles"
      ? Article
      : K extends "ideas"
        ? Idea
        : K extends "collaborations"
          ? Collaboration
          : Achievement
> {
  return enqueueWrite(async () => {
    const entries = await getAllEntries(kind);
    const index = entries.findIndex((entry) => entry.id === id);
    if (index === -1) throw new ContentNotFoundError("That entry no longer exists.");

    const existing = entries[index];
    const candidate = {
      ...existing,
      ...input,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
      publishedAt:
        input.status === "published"
          ? ((input.publishedAt as string | undefined) || existing.publishedAt || new Date().toISOString().slice(0, 10))
          : ((input.publishedAt as string | undefined) ?? existing.publishedAt),
    };

    const entry = COLLECTION_SCHEMAS[kind].parse(candidate) as AnyEntry;

    if (entries.some((other) => other.id !== id && other.slug === entry.slug)) {
      throw new ContentConflictError(`The slug "${entry.slug}" is already in use.`);
    }

    entries[index] = entry as never;
    await writeJsonAtomic(COLLECTION_FILES[kind], entries);
    return entry as never;
  });
}

export async function deleteEntry(kind: EntryKind, id: string): Promise<void> {
  await enqueueWrite(async () => {
    const entries = await getAllEntries(kind);
    const next = entries.filter((entry) => entry.id !== id);
    if (next.length === entries.length) {
      throw new ContentNotFoundError("That entry no longer exists.");
    }
    await writeJsonAtomic(COLLECTION_FILES[kind], next);
  });
}

export async function addMedia(asset: MediaAsset): Promise<MediaAsset> {
  return enqueueWrite(async () => {
    const parsed = mediaAssetSchema.parse(asset);
    const media = await getMedia();
    media.unshift(parsed);
    await writeJsonAtomic("media.json", media);
    return parsed;
  });
}

export async function removeMedia(id: string): Promise<MediaAsset | null> {
  return enqueueWrite(async () => {
    const media = await getMedia();
    const asset = media.find((item) => item.id === id) ?? null;
    if (!asset) return null;
    await writeJsonAtomic(
      "media.json",
      media.filter((item) => item.id !== id),
    );
    return asset;
  });
}

export async function replaceMedia(media: MediaAsset[]): Promise<void> {
  await enqueueWrite(async () => {
    await writeJsonAtomic("media.json", media.map((item) => mediaAssetSchema.parse(item)));
  });
}

export async function removeSampleContent(): Promise<Record<string, number>> {
  return enqueueWrite(async () => {
    const removed: Record<string, number> = {};
    const kinds: EntryKind[] = ["projects", "articles", "ideas", "collaborations", "achievements"];

    for (const kind of kinds) {
      const entries = await getAllEntries(kind);
      const kept = entries.filter((entry) => !entry.sample);
      removed[kind] = entries.length - kept.length;
      if (kept.length !== entries.length) {
        await writeJsonAtomic(COLLECTION_FILES[kind], kept);
      }
    }

    const profile = await getProfile();
    await writeJsonAtomic("profile.json", { ...profile, sampleContent: false });
    return removed;
  });
}

/* -------------------------------------------------------------------------- */
/*  Errors                                                                     */
/* -------------------------------------------------------------------------- */

export class ContentNotFoundError extends Error {}

export class ContentConflictError extends Error {}

/* -------------------------------------------------------------------------- */
/*  Cross-entry helpers                                                        */
/* -------------------------------------------------------------------------- */

export async function getAllContent() {
  const [projects, articles, ideas, collaborations, achievements, profile] = await Promise.all([
    getAllEntries("projects"),
    getAllEntries("articles"),
    getAllEntries("ideas"),
    getAllEntries("collaborations"),
    getAllEntries("achievements"),
    getProfile(),
  ]);
  return { projects, articles, ideas, collaborations, achievements, profile };
}

export { CONTENT_DIR, collaborationSchema };
