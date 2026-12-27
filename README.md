# Arrab — creative technology studio

A studio site for one practice with three rooms: **Technology**, **Fashion** and **Music**. Alongside the rooms are a **Journal**, an **Archive** of ideas, collaborations and milestones, an **About** page and site-wide search. Every piece of public content is managed from a private studio desk at `/admin`.

The site is deliberately a studio — not a developer portfolio template. It uses original generative SVG artwork, room-specific palettes and typography, and a shared content model so a garage prototype, a garment study and a composition all feel like files in the same archive.

## Stack

- **Next.js 16** (App Router, React Server Components, typed routes)
- **React 19** and **TypeScript**
- **Tailwind CSS 4** with a custom design system in `src/app/globals.css`
- **Motion** for page transitions and small interface gestures
- **Zod** for validating content on read and write
- **React Markdown + remark-gfm** for journal and project bodies
- **Postgres** as the content store, queried with `@neondatabase/serverless` — entries, profile and uploaded media all persist in the database

No stock imagery or fabricated project photography is bundled. Artwork is drawn in SVG from a deterministic seed, and the owner can override any visual with an upload.

## Quick start

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local     # Windows PowerShell: Copy-Item .env.example .env.local
# Set DATABASE_URL in .env.local to a Postgres connection string (e.g. Neon)
npm run dev
```

Open <http://localhost:3000>. The admin desk is at <http://localhost:3000/admin>. Tables are created automatically in Postgres on first use.

In local `next dev`, if `ADMIN_PASSWORD` is not set, the fallback password is **`arrab-studio`** (never shown in the UI and disabled on Vercel and production builds). Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` before deploying — production login is disabled without them.

### Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used by metadata, sitemap and Open Graph images. |
| `ADMIN_PASSWORD` | Studio desk password. Required in production. |
| `ADMIN_SESSION_SECRET` | HMAC secret for the session cookie (32+ random characters). Required in production. |
| `DATABASE_URL` | Postgres connection string. Required — content, profile and media are stored in Postgres. |

Generate a secret with `openssl rand -base64 32` (or any password manager).

## The studio desk

`/admin` is a private, `noindex` area with its own dark-sidebar shell:

- **Overview** — counts, recent files, drafts, sample-content warning.
- **Projects / Journal / Ideas / Collaborations / Milestones** — lists with status filters, and a full editor for each kind.
- **Media** — upload images, audio and video; copy public URLs; delete files.
- **Settings** — studio name, tagline, statement, philosophy, contact details, social links, SEO copy, sample cleanup.

Editor behaviour:

- **Status** is separate from **phase/stage**: an entry can be *in development* and still be a published file, or finished but kept as a draft.
- **Preview** opens `/preview/[kind]/[id]`, which requires an admin session and works for drafts. Drafts never appear on public routes, in search, sitemap or related content.
- **Featured** entries appear on the homepage, ordered by feature rank then date.
- **Connections** link files across kinds; related work is shown at the bottom of detail pages.
- **Publishing** saves the entry to Postgres and revalidates the public site immediately.
- **Artwork** has a style and seed; “Shuffle” gives a new composition without changing the copy. Adding an image URL overrides the generated artwork.
- **Sample content** is flagged on the entry (`sample: true`) and can be removed all at once from Settings.

Uploads accept PNG, JPEG, WebP, AVIF, GIF, MP3, WAV, OGG, M4A, MP4 and WebM up to 16 MB. File metadata and bytes are stored in Postgres and served from `/uploads/[filename]`, so uploads work on serverless hosts such as Vercel. (Vercel's own request body limit of ~4.5 MB still applies there.)

## Content model

Content is stored in Postgres as validated documents:

- **`studio_profile`** — a single row (`id = 1`) holding the validated studio profile.
- **`entries`** — one row per project, journal article, idea, collaboration or milestone, keyed by `(kind, id)` and uniquely constrained by `(kind, slug)`. The validated entry document is stored in a `jsonb` column alongside kind, slug and status.
- **`media_assets`** — metadata plus the binary file (`bytea`) for each upload.

Tables and indexes are created automatically on first use. Schemas and enums are in `src/lib/content/schema.ts`, and all reads and writes are validated with Zod. The unique database constraint prevents duplicate slugs, and writes are single SQL statements.

All entries share a base shape: `id`, `slug`, `title`, `subtitle`, `summary`, `status` (`draft | published | archived`), `featured`, `featuredRank`, `tags`, `visual`, `gallery`, `body`, `links`, `relatedIds`, `sample` and dates.

Kind-specific fields:

- **Project** — room (`discipline`), `phase`, category, year, role, collaborators, problem/concept/process, technologies, fashion pieces, music credits/audio/embed/streaming.
- **Article** — excerpt, author, category.
- **Idea** — room, `stage`, inspiration, concept.
- **Collaboration** — collaborator, rooms, contribution, credits, date.
- **Achievement** — category, date, external URL.
- **Profile** — studio identity, philosophy, contact, SEO defaults.
- **Media** — uploaded file metadata and bytes.

### Content and samples

The studio starts without fabricated projects, collaborations or achievements. Empty states are part of the design. If you import sample entries, they carry `sample: true` and can be removed together from **Settings → Sample content**.

1. Sign in at `/admin`.
2. Add or edit content in the desk.
3. Open **Settings** to update the studio profile and SEO copy.
4. Point `NEXT_PUBLIC_SITE_URL` at the real domain and re-check `/sitemap.xml` and social cards.

Do not add achievements, press or collaborations that did not happen.

## Artwork

`src/components/studio/VisualFrame.tsx` renders deterministic SVG compositions for five palettes: studio, technology, fashion, music and editorial. Each has three composition variants; the seed selects the variant and the details, so a file looks the same on every render while different files look distinct.

This is also the seam for a future 3D studio: content refers to a `visual` model rather than a hard-coded image, and `VisualFrame` is the single place that resolves it. No 3D is implemented today.

## Deployment

The app is a standard Node server:

```bash
npm run build
npm start
```

Production requirements (including Vercel):

- **`DATABASE_URL`** — a Postgres database such as Neon. Tables are created automatically on first use; content, profile and uploads persist there.
- **`ADMIN_PASSWORD`** and **`ADMIN_SESSION_SECRET`** — required for the studio desk. The local development fallback is disabled on Vercel and production builds.
- **`NEXT_PUBLIC_SITE_URL`** — the real canonical domain.
- **HTTPS.** The session cookie is marked `secure` in production, so sign-in requires HTTPS.
- **Backups.** Back up the Postgres database; it is the site's data.

No writable filesystem is required, so the app runs on Vercel serverless functions without a volume.

The login endpoint has an in-memory rate limit (8 attempts / 10 minutes per client). That is appropriate for a single-instance studio site; use a shared store if you run multiple instances.

Security notes:

- Password comparison and cookie signatures use constant-time checks.
- The session is an HMAC-signed, `httpOnly`, `sameSite=lax` cookie valid for eight hours.
- Admin API routes require a session and reject cross-origin requests.
- Admin pages are excluded from indexing; previews require a session.
- Filenames are generated server-side; MIME types are allow-listed.

## Project structure

```
src/
  app/
    (site)/            public pages: rooms, journal, ideas, archive, about, search, preview
    admin/             login + guarded studio desk
    api/admin/         login, logout, entries CRUD, media, profile, samples
    api/og/            dynamic Open Graph image
  components/
    studio/            header, footer, cards, visuals, markdown, filters, room UI
    pages/             shared detail and room views
    admin/             desk shell, editor, media manager, settings
  lib/
    content/           schemas, Postgres store, queries, admin options
    auth.ts            sessions, password checks, rate limiting
    api.ts             API guards and error mapping
    rooms.ts           room definitions, labels, navigation
uploads/[filename]     serves media bytes stored in Postgres
scripts/shots.mjs      headless Chrome screenshot QA
```

## Scripts

```bash
npm run dev      # development server
npm run build    # production build (also regenerates typed routes)
npm start        # production server
npm run lint     # ESLint
```

Visual QA:

```bash
node scripts/shots.mjs / /technology /journal /admin
```

Uses headless Chrome via `playwright-core`. Set `CHROME_PATH` if Chrome is not at the default Windows path and `BASE_URL` if the dev server is not on port 3000. Screenshots are written to `.shots/` (ignored by Git).

## Accessibility & performance

- Semantic landmarks, a skip link, visible focus styles and keyboard-operable menus.
- Reduced-motion support disables marquees, page transitions and hover movement.
- All generated artwork is `aria-hidden` unless meaningful alt text is supplied; uploads use owner-provided alt text.
- Public pages are statically rendered where possible; only search, admin and preview are dynamic. Images use `next/image` with room-appropriate sizes, and fonts are self-hosted through `next/font`.

---

Built as a working studio site, not a mockup. Replace the sample files, keep the empty states honest, and the archive will grow with the practice.
