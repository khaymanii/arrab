import Link from "next/link";

import { EntryCard } from "@/components/studio/EntryCard";
import { Markdown } from "@/components/studio/Markdown";
import { AudioBlock, MediaGallery } from "@/components/studio/Media";
import { ShareRow } from "@/components/studio/ShareRow";
import { VisualFrame } from "@/components/studio/VisualFrame";
import type { RelatedEntry } from "@/lib/content/queries";
import type { Project } from "@/lib/content/schema";
import { videoEmbedUrl } from "@/lib/embeds";
import { formatDate } from "@/lib/format";
import { STAGE_LABELS, getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] gap-3 border-b border-line py-2.5">
      <dt className="eyebrow-sm pt-0.5 text-ink-3">{label}</dt>
      <dd className="text-[0.82rem] leading-relaxed text-ink-2">{children}</dd>
    </div>
  );
}

function DisciplineBlock({
  label,
  title,
  children,
  index,
}: {
  label: string;
  title?: string;
  children: React.ReactNode;
  index: string;
}) {
  return (
    <section className="mt-12 border-t border-line pt-5">
      <div className="flex items-baseline justify-between gap-4">
        <p className="eyebrow text-ink-3">{label}</p>
        <span className="eyebrow-sm text-ink-3">{index}</span>
      </div>
      {title ? <h2 className="display mt-4 text-[clamp(1.9rem,3.2vw,2.8rem)]">{title}</h2> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ProjectDetailView({
  project,
  related,
  neighbours,
}: {
  project: Project;
  related: RelatedEntry[];
  neighbours: { previous?: Project; next?: Project; position: number; total: number };
}) {
  const room = getRoom(project.discipline);
  const embed = videoEmbedUrl(project.embedUrl);
  const hasTechDetails = Boolean(project.problem || project.concept || project.process || project.technologies.length);
  const hasFashionDetails = Boolean(project.inspiration || project.products.length || project.releaseInfo);
  const hasMusicDetails = Boolean(
    project.artist || project.credits.length || project.audioUrl || project.embedUrl || project.streaming.length,
  );

  return (
    <article>
      <header className={cn("border-b border-ink bg-[var(--tone)] text-[var(--tone-ink)]", room.tone)}>
        <div className="wrap pt-6 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--tone-line)] pb-4">
            <Link href={room.href} className="eyebrow-sm link-line opacity-75 hover:opacity-100">
              ← {room.label} room
            </Link>
            <p className="eyebrow-sm opacity-55">
              File {String(neighbours.position).padStart(2, "0")} / {String(neighbours.total).padStart(2, "0")} ·{" "}
              {STAGE_LABELS[project.phase]}
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow text-[var(--tone-bright)]">{project.category || room.label}</p>
              <h1 className="display mt-3 text-[clamp(2.9rem,7.5vw,7rem)]">{project.title}</h1>
              {project.subtitle ? (
                <p className="mt-4 max-w-2xl font-serif text-[clamp(1.3rem,2.3vw,2rem)] italic leading-[1.15] text-[var(--tone-bright)]">
                  {project.subtitle}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-md text-[0.9rem] leading-relaxed opacity-75">{project.summary}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-5 border-t border-[var(--tone-line)] pt-4">
                <div>
                  <dt className="eyebrow-sm opacity-50">Phase</dt>
                  <dd className="mt-1 text-[0.8rem]">{STAGE_LABELS[project.phase]}</dd>
                </div>
                <div>
                  <dt className="eyebrow-sm opacity-50">Year</dt>
                  <dd className="mt-1 text-[0.8rem]">{project.year || formatDate(project.publishedAt)}</dd>
                </div>
                {project.collectionNumber ? (
                  <div className="mt-3">
                    <dt className="eyebrow-sm opacity-50">Collection</dt>
                    <dd className="mt-1 text-[0.8rem]">{project.collectionNumber}</dd>
                  </div>
                ) : null}
                {project.artist ? (
                  <div className="mt-3">
                    <dt className="eyebrow-sm opacity-50">Artist</dt>
                    <dd className="mt-1 text-[0.8rem]">{project.artist}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </div>
        </div>
      </header>

      <div className="wrap pt-8 sm:pt-10">
        <VisualFrame
          visual={project.visual}
          className="aspect-[4/3] w-full border border-line sm:aspect-[16/9]"
          sizes="(min-width: 1440px) 1400px, 100vw"
          priority
        />
        {project.visual.caption ? (
          <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-ink-3">{project.visual.caption}</p>
        ) : null}
      </div>

      <div className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow text-ink-3">File notes</p>
            <dl className="mt-4">
              <Fact label="Room">{room.label}</Fact>
              <Fact label="Phase">{STAGE_LABELS[project.phase]}</Fact>
              {project.year ? <Fact label="Year">{project.year}</Fact> : null}
              {project.role ? <Fact label="Role">{project.role}</Fact> : null}
              {project.collaborators.length > 0 ? (
                <Fact label="With">{project.collaborators.join(", ")}</Fact>
              ) : null}
              <Fact label="Published">{formatDate(project.publishedAt)}</Fact>
              {project.tags.length > 0 ? <Fact label="Tags">{project.tags.join(", ")}</Fact> : null}
            </dl>

            {project.links.length > 0 ? (
              <div className="mt-7">
                <p className="eyebrow text-ink-3">Links</p>
                <ul className="mt-3 space-y-2">
                  {project.links.map((link) => (
                    <li key={`${link.label}-${link.href}`}>
                      <a
                        href={link.href}
                        target={link.href.startsWith("http") ? "_blank" : undefined}
                        rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                        className="eyebrow-sm arrow-slide inline-flex text-ink hover:text-signal"
                      >
                        {link.label} <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-8 border-t border-line pt-4">
              <ShareRow title={project.title} />
            </div>
          </div>
        </aside>

        <div className="lg:col-span-8 lg:col-start-5">
          <Markdown content={project.body} />

          {project.discipline === "technology" && hasTechDetails ? (
            <>
              {project.problem ? (
                <DisciplineBlock label="Problem / inspiration" index="01">
                  <p className="max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">{project.problem}</p>
                </DisciplineBlock>
              ) : null}
              {project.concept ? (
                <DisciplineBlock label="Concept" index="02">
                  <p className="max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">{project.concept}</p>
                </DisciplineBlock>
              ) : null}
              {project.technologies.length > 0 ? (
                <DisciplineBlock label="Built with" index="03">
                  <ul className="flex flex-wrap gap-2">
                    {project.technologies.map((technology) => (
                      <li key={technology} className="border border-line px-3 py-1.5 text-[0.75rem] text-ink-2">
                        {technology}
                      </li>
                    ))}
                  </ul>
                </DisciplineBlock>
              ) : null}
              {project.process ? (
                <DisciplineBlock label="Process" index="04">
                  <p className="max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">{project.process}</p>
                </DisciplineBlock>
              ) : null}
            </>
          ) : null}

          {project.discipline === "fashion" && hasFashionDetails ? (
            <>
              {project.inspiration ? (
                <DisciplineBlock label="Inspiration" index="01">
                  <blockquote className="max-w-2xl border-l-2 border-signal pl-5 font-serif text-[1.55rem] italic leading-[1.25] text-ink">
                    {project.inspiration}
                  </blockquote>
                </DisciplineBlock>
              ) : null}
              {project.collectionNumber ? (
                <DisciplineBlock label="Edition" index="02">
                  <p className="text-[0.95rem] text-ink-2">
                    Collection {project.collectionNumber}
                    {project.year ? ` — ${project.year}` : ""}
                  </p>
                </DisciplineBlock>
              ) : null}
              {project.products.length > 0 ? (
                <DisciplineBlock label="Pieces" title="In this study" index="03">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {project.products.map((product, index) => (
                      <div key={`${product.name}-${index}`} className="border border-line bg-paper-2/50">
                        {product.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="aspect-[4/5] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[4/5] items-center justify-center border-b border-line bg-paper-2">
                            <span className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3">
                              Image forthcoming
                            </span>
                          </div>
                        )}
                        <div className="p-4">
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-serif text-xl leading-tight">{product.name}</h3>
                            <span className="font-mono text-[0.55rem] text-ink-3">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </div>
                          <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-3">{product.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </DisciplineBlock>
              ) : null}
              {project.releaseInfo ? (
                <DisciplineBlock label="Release" index="04">
                  <p className="text-[0.95rem] text-ink-2">{project.releaseInfo}</p>
                </DisciplineBlock>
              ) : null}
            </>
          ) : null}

          {project.discipline === "music" && hasMusicDetails ? (
            <>
              <DisciplineBlock label="Listen" title={project.artist ? `${project.artist} — ${project.title}` : project.title} index="01">
                <div className="space-y-4">
                  <AudioBlock src={project.audioUrl} title={project.title} />
                  {embed ? (
                    <div className="border border-line">
                      <iframe
                        src={embed}
                        title={`${project.title} — video`}
                        className="aspect-video w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  ) : null}
                  {project.embedUrl && !embed ? (
                    <a
                      href={project.embedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="eyebrow-sm arrow-slide inline-flex text-ink hover:text-signal"
                    >
                      Watch / listen externally <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {project.streaming.length > 0 ? (
                    <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
                      {project.streaming.map((link) => (
                        <li key={`${link.label}-${link.href}`}>
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="eyebrow-sm link-line text-ink hover:text-signal"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </DisciplineBlock>
              {project.credits.length > 0 ? (
                <DisciplineBlock label="Credits" index="02">
                  <dl className="max-w-xl">
                    {project.credits.map((credit, index) => (
                      <div
                        key={`${credit.role}-${credit.name}-${index}`}
                        className="grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-2.5"
                      >
                        <dt className="eyebrow-sm text-ink-3">{credit.role}</dt>
                        <dd className="text-[0.85rem] text-ink-2">{credit.name}</dd>
                      </div>
                    ))}
                  </dl>
                </DisciplineBlock>
              ) : null}
              {project.releaseInfo ? (
                <DisciplineBlock label="Release" index="03">
                  <p className="text-[0.95rem] text-ink-2">{project.releaseInfo}</p>
                </DisciplineBlock>
              ) : null}
            </>
          ) : null}

          {project.gallery.length > 0 ? (
            <DisciplineBlock label="Visual notes" title="Gallery" index="—">
              <MediaGallery items={project.gallery} />
            </DisciplineBlock>
          ) : null}

          {related.length > 0 ? (
            <section className="mt-16 border-t border-ink pt-5">
              <div className="flex items-baseline justify-between gap-4">
                <p className="eyebrow text-ink-3">Related files</p>
                <Link href="/archive" className="eyebrow-sm link-line text-ink hover:text-signal">
                  Archive
                </Link>
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-3">
                {related.map((item, index) => (
                  <EntryCard
                    key={item.id}
                    entry={{
                      id: item.id,
                      title: item.title,
                      summary: item.summary,
                      meta: item.meta,
                      href: item.href,
                      visual: item.visual,
                      index: String(index + 1).padStart(2, "0"),
                    }}
                    showSummary={false}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <div className="mt-12 border-t border-line pt-4">
            <ShareRow title={project.title} />
          </div>
        </div>
      </div>

      <nav aria-label="Project navigation" className="border-t border-ink">
        <div className="wrap grid sm:grid-cols-2">
          {neighbours.previous ? (
            <Link
              href={`/${neighbours.previous.discipline}/${neighbours.previous.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-6 sm:border-b-0 sm:border-r sm:pr-8"
            >
              <span className="eyebrow-sm text-ink-3">← Previous file</span>
              <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                {neighbours.previous.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {neighbours.next ? (
            <Link
              href={`/${neighbours.next.discipline}/${neighbours.next.slug}`}
              className="group flex flex-col gap-2 py-6 sm:items-end sm:pl-8 sm:text-right"
            >
              <span className="eyebrow-sm text-ink-3">Next file →</span>
              <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                {neighbours.next.title}
              </span>
            </Link>
          ) : null}
        </div>
      </nav>
    </article>
  );
}
