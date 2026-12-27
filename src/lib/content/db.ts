import "server-only";

import { neon } from "@neondatabase/serverless";

function createClient() {
  return neon(databaseUrl());
}

type Sql = ReturnType<typeof createClient>;

let client: Sql | null = null;
let clientUrl = "";
let schemaReady: Promise<void> | null = null;
let schemaUrl = "";

export function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Add a Postgres connection string to the environment before using the studio desk.",
    );
  }
  return url;
}

function sqlClient(): Sql {
  const url = databaseUrl();
  if (!client || clientUrl !== url) {
    client = createClient();
    clientUrl = url;
    schemaReady = null;
    schemaUrl = "";
  }
  return client;
}

async function createSchema() {
  const sql = sqlClient();

  await sql`
    CREATE TABLE IF NOT EXISTS studio_profile (
      id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      data jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS entries (
      kind text NOT NULL CHECK (kind IN ('projects', 'articles', 'ideas', 'collaborations', 'achievements')),
      id text NOT NULL,
      slug text NOT NULL,
      status text NOT NULL,
      data jsonb NOT NULL,
      created_at text NOT NULL,
      updated_at text NOT NULL,
      PRIMARY KEY (kind, id),
      UNIQUE (kind, slug)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS media_assets (
      id text PRIMARY KEY,
      filename text NOT NULL UNIQUE,
      url text NOT NULL,
      name text NOT NULL DEFAULT '',
      alt text NOT NULL DEFAULT '',
      mime text NOT NULL,
      size integer NOT NULL CHECK (size > 0),
      width integer,
      height integer,
      created_at text NOT NULL,
      bytes bytea NOT NULL
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS entries_kind_created_idx ON entries (kind, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS media_assets_created_idx ON media_assets (created_at DESC)`;
}

/**
 * Returns the Neon query function after making sure the tables exist.
 * Schema creation is memoized per server process, so it costs one round of
 * `CREATE TABLE IF NOT EXISTS` checks on a cold start and nothing afterwards.
 */
export async function getSql(): Promise<Sql> {
  const sql = sqlClient();
  const url = databaseUrl();

  if (!schemaReady || schemaUrl !== url) {
    schemaUrl = url;
    schemaReady = createSchema().catch((error: unknown) => {
      schemaReady = null;
      schemaUrl = "";
      throw error;
    });
  }

  await schemaReady;
  return sql;
}

export function jsonColumn(value: unknown): unknown {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return value;
    }
  }
  return value;
}

export function pgErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const record = error as { code?: unknown; cause?: unknown };
  if (typeof record.code === "string") return record.code;
  return pgErrorCode(record.cause);
}
