import "server-only";

import { randomUUID } from "node:crypto";

import { getSql, jsonColumn, pgErrorCode } from "./db";
import {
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

type SqlRow = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/*  Row helpers                                                                */
/* -------------------------------------------------------------------------- */

function asText(value: unknown): string {
  return value == null ? "" : String(value);
}

function asOptionalNumber(value: unknown): number | undefined {
  if (value == null) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function mediaFromRow(row: SqlRow): MediaAsset {
  const width = asOptionalNumber(row.width);
  const height = asOptionalNumber(row.height);
  return mediaAssetSchema.parse({
    id: asText(row.id),
    url: asText(row.url),
    name: asText(row.name),
    alt: asText(row.alt),
    mime: asText(row.mime),
    size: Number(row.size) || 0,
    ...(width === undefined ? {} : { width }),
    ...(height === undefined ? {} : { height }),
    createdAt: asText(row.created_at),
  });
}

/* -------------------------------------------------------------------------- */
/*  Reads                                                                      */
/* -------------------------------------------------------------------------- */

export async function getProfile(): Promise<StudioProfile> {
  const sql = await getSql();
  const rows = (await sql`SELECT data FROM studio_profile WHERE id = 1 LIMIT 1`) as SqlRow[];
  const raw = rows[0] ? jsonColumn(rows[0].data) : {};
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
  const sql = await getSql();
  const rows = (await sql`
    SELECT data FROM entries WHERE kind = ${kind} ORDER BY created_at ASC, id ASC
  `) as SqlRow[];

  const entries = rows.map((row, index) => {
    const parsed = COLLECTION_SCHEMAS[kind].safeParse(jsonColumn(row.data));
    if (!parsed.success) {
      throw new Error(`Invalid ${kind} entry in the database (row ${index + 1}): ${parsed.error.message}`);
    }
    return parsed.data;
  });

  return entries as never;
}

export async function getEntriesByStatus<K extends EntryKind>(
  kind: K,
  statuses: ContentStatus[],
): Promise<Awaited<ReturnType<typeof getAllEntries<K>>>> {
  const entries = await getAllEntries(kind);
  return entries.filter((entry) => statuses.includes(entry.status)) as never;
}

export async function getMedia(): Promise<MediaAsset[]> {
  const sql = await getSql();
  const rows = (await sql`
    SELECT id, url, name, alt, mime, size, width, height, created_at
    FROM media_assets
    ORDER BY created_at DESC
  `) as SqlRow[];
  return rows.map(mediaFromRow);
}

export async function getMediaFile(filename: string): Promise<{
  filename: string;
  mime: string;
  size: number;
  bytes: Buffer;
  name: string;
  createdAt: string;
} | null> {
  const sql = await getSql();
  const rows = (await sql`
    SELECT filename, name, mime, size, created_at, encode(bytes, 'base64') AS data
    FROM media_assets
    WHERE filename = ${filename}
    LIMIT 1
  `) as SqlRow[];

  const row = rows[0];
  if (!row) return null;

  return {
    filename: asText(row.filename),
    name: asText(row.name),
    mime: asText(row.mime),
    size: Number(row.size) || 0,
    createdAt: asText(row.created_at),
    bytes: Buffer.from(asText(row.data), "base64"),
  };
}

/* -------------------------------------------------------------------------- */
/*  Writes                                                                     */
/* -------------------------------------------------------------------------- */

export async function saveProfile(input: Partial<StudioProfile>): Promise<StudioProfile> {
  const sql = await getSql();
  const current = await getProfile();
  const parsed = studioProfileSchema.parse({ ...current, ...input });

  await sql`
    INSERT INTO studio_profile (id, data, updated_at)
    VALUES (1, ${JSON.stringify(parsed)}::jsonb, now())
    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
  `;
  return parsed;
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
  const sql = await getSql();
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

  try {
    await sql`
      INSERT INTO entries (kind, id, slug, status, data, created_at, updated_at)
      VALUES (
        ${kind},
        ${entry.id},
        ${entry.slug},
        ${entry.status},
        ${JSON.stringify(entry)}::jsonb,
        ${entry.createdAt},
        ${entry.updatedAt}
      )
    `;
  } catch (error) {
    if (pgErrorCode(error) === "23505") {
      throw new ContentConflictError(`The slug "${entry.slug}" is already in use.`);
    }
    throw error;
  }

  return entry as never;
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
  const sql = await getSql();
  const rows = (await sql`
    SELECT data FROM entries WHERE kind = ${kind} AND id = ${id} LIMIT 1
  `) as SqlRow[];

  if (!rows[0]) throw new ContentNotFoundError("That entry no longer exists.");

  const existing = COLLECTION_SCHEMAS[kind].parse(jsonColumn(rows[0].data)) as AnyEntry;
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

  try {
    const updated = (await sql`
      UPDATE entries
      SET slug = ${entry.slug},
          status = ${entry.status},
          data = ${JSON.stringify(entry)}::jsonb,
          updated_at = ${entry.updatedAt}
      WHERE kind = ${kind} AND id = ${id}
      RETURNING id
    `) as SqlRow[];

    if (!updated[0]) throw new ContentNotFoundError("That entry no longer exists.");
  } catch (error) {
    if (error instanceof ContentNotFoundError) throw error;
    if (pgErrorCode(error) === "23505") {
      throw new ContentConflictError(`The slug "${entry.slug}" is already in use.`);
    }
    throw error;
  }

  return entry as never;
}

export async function deleteEntry(kind: EntryKind, id: string): Promise<void> {
  const sql = await getSql();
  const rows = (await sql`
    DELETE FROM entries WHERE kind = ${kind} AND id = ${id} RETURNING id
  `) as SqlRow[];

  if (!rows[0]) throw new ContentNotFoundError("That entry no longer exists.");
}

export async function addMedia(
  asset: MediaAsset,
  file: { filename: string; bytes: Buffer | Uint8Array },
): Promise<MediaAsset> {
  const sql = await getSql();
  const parsed = mediaAssetSchema.parse(asset);
  const base64 = Buffer.from(file.bytes).toString("base64");

  try {
    await sql`
      INSERT INTO media_assets (id, filename, url, name, alt, mime, size, width, height, created_at, bytes)
      VALUES (
        ${parsed.id},
        ${file.filename},
        ${parsed.url},
        ${parsed.name},
        ${parsed.alt},
        ${parsed.mime},
        ${parsed.size},
        ${parsed.width ?? null},
        ${parsed.height ?? null},
        ${parsed.createdAt},
        decode(${base64}, 'base64')
      )
    `;
  } catch (error) {
    if (pgErrorCode(error) === "23505") {
      throw new ContentConflictError("A file with that name already exists.");
    }
    throw error;
  }

  return parsed;
}

export async function removeMedia(id: string): Promise<MediaAsset | null> {
  const sql = await getSql();
  const rows = (await sql`
    DELETE FROM media_assets WHERE id = ${id}
    RETURNING id, url, name, alt, mime, size, width, height, created_at
  `) as SqlRow[];

  const row = rows[0];
  return row ? mediaFromRow(row) : null;
}

export async function removeSampleContent(): Promise<Record<string, number>> {
  const sql = await getSql();
  const deleted = (await sql`
    DELETE FROM entries WHERE data @> '{"sample": true}'::jsonb RETURNING kind
  `) as SqlRow[];

  const removed: Record<string, number> = {
    projects: 0,
    articles: 0,
    ideas: 0,
    collaborations: 0,
    achievements: 0,
  };

  for (const row of deleted) {
    const kind = asText(row.kind);
    removed[kind] = (removed[kind] ?? 0) + 1;
  }

  const profile = await getProfile();
  await saveProfile({ ...profile, sampleContent: false });
  return removed;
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

export { collaborationSchema };
