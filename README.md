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
- JSON files on disk as the content store — no database to operate

No stock imagery or fabricated project photography is bundled. Artwork is drawn in SVG from a deterministic seed, and the owner can override any visual with an upload.

## Quick start

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local     # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The admin desk is at <http://localhost:3000/admin>.

In development, if `ADMIN_PASSWORD` is not set, the fallback password is **`arrab-studio`**. Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` before deploying — production login is disabled without them.

### Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used by metadata, sitemap and Open Graph images. |
| `ADMIN_PASSWORD` | Studio desk password. Required in production. |
| `ADMIN_SESSION_SECRET` | HMAC secret for the session cookie (32+ random characters). Required in production. |
| `CONTENT_DIR` | Optional absolute path to the content directory. Defaults to `./content`. |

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
- **Publishing** writes the file and revalidates the public site immediately.
- **Artwork** has a style and seed; “Shuffle” gives a new composition without changing the copy. Adding an image URL overrides the generated artwork.
- **Sample content** is flagged on the entry (`sample: true`) and can be removed all at once from Settings.

Uploads accept PNG, JPEG, WebP, AVIF, GIF, MP3, WAV, OGG, M4A, MP4 and WebM up to 16 MB. Files land in `public/uploads/`.

## Content model

Content lives in `content/` as validated JSON:

```
content/
  profile.json
  projects.json
  articles.json
  ideas.json
  collaborations.json
  achievements.json
  media.json
```

Schemas and enums are in `src/lib/content/schema.ts`. All entries share a base shape: `id`, `slug`, `title`, `subtitle`, `summary`, `status` (`draft | published | archived`), `featured`, `featuredRank`, `tags`, `visual`, `gallery`, `body`, `links`, `relatedIds`, `sample` and dates.

Kind-specific fields:

- **Project** — room (`discipline`), `phase`, category, year, role, collaborators, problem/concept/process, technologies, fashion pieces, music credits/audio/embed/streaming.
- **Article** — excerpt, author, category.
- **Idea** — room, `stage`, inspiration, concept.
- **Collaboration** — collaborator, rooms, contribution, credits, date.
- **Achievement** — category, date, external URL.
- **Profile** — studio identity, philosophy, contact, SEO defaults.
- **Media** — uploaded file metadata.

Reads are validated; invalid JSON fails loudly rather than rendering partial content. Writes are queued and atomic (write to a temporary file, then rename), so a crash cannot leave a half-written collection.

### Replacing the sample content

The repository ships with clearly marked placeholder work so the design can be reviewed. Nothing claims to be a real client, award or collaboration: collaborations and achievements start empty with designed empty states.

1. Sign in at `/admin`.
2. Edit or delete the seeded entries (they carry a `sample` badge in the desk).
3. Or open **Settings → Sample content → Remove sample files** once your own work is ready. This deletes every entry still marked as a sample and clears the profile flag.
4. Replace the studio profile and SEO copy in **Settings**.
5. Point `NEXT_PUBLIC_SITE_URL` at the real domain and re-check `/sitemap.xml` and social cards.

Do not add achievements, press or collaborations that did not happen. Empty states are intentionally part of the design.

## Artwork

`src/components/studio/VisualFrame.tsx` renders deterministic SVG compositions for five palettes: studio, technology, fashion, music and editorial. Each has three composition variants; the seed selects the variant and the details, so a file looks the same on every render while different files look distinct.

This is also the seam for a future 3D studio: content refers to a `visual` model rather than a hard-coded image, and `VisualFrame` is the single place that resolves it. No 3D is implemented today.

## Deployment

The app is a standard Node server:

```bash
npm run build
npm start
```

Production requirements:

- **A persistent, writable content directory.** Mount a volume and set `CONTENT_DIR` to it, or keep the repository’s `content/` on persistent disk.
- **A persistent, writable uploads directory.** `public/uploads/` must survive deploys. Mount a volume there (or symlink it to one).
- **Or a different persistence layer.** Serverless platforms with read-only filesystems (including Vercel’s default runtime) cannot accept admin writes. Either run this on a VPS/container with a volume, or replace `src/lib/content/store.ts` with a database/object-storage adapter and keep the same query surface.
- **HTTPS.** The session cookie is marked `secure` in production, so sign-in requires HTTPS.
- **Backups.** Copy `content/` and `public/uploads/` together; they are the site’s data.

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
    content/           schemas, JSON store, queries, admin options
    auth.ts            sessions, password checks, rate limiting
    api.ts             API guards and error mapping
    rooms.ts           room definitions, labels, navigation
content/               editable content (JSON)
public/uploads/        owner uploads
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
