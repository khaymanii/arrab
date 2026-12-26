import type { Metadata } from "next";
import Link from "next/link";

import { ArchiveNav } from "@/components/studio/ArchiveNav";
import { Markdown } from "@/components/studio/Markdown";
import { PageHeader } from "@/components/studio/Section";
import { VisualFrame } from "@/components/studio/VisualFrame";
import {
  getPublishedCollaborations,
  getPublishedProjects,
} from "@/lib/content/queries";
import type { StudioProfile } from "@/lib/content/schema";
import { getProfile } from "@/lib/content/store";
import { formatDate } from "@/lib/format";
import { getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Collaborations",
  description:
    "The people, studios and organisations Arrab builds with — documented as part of the shared creative archive.",
  alternates: { canonical: "/collaborations" },
  openGraph: {
    title: "Collaborations — Arrab",
    description: "People and studios Arrab builds with.",
    url: "/collaborations",
    images: [
      {
        url: "/api/og?title=Collaborations&label=The%20studio%20record&kind=studio",
        width: 1200,
        height: 630,
      },
    ],
  },
};

async function OpenRecord({ profile }: { profile: StudioProfile }) {
  return (
    <div className="grid border border-ink lg:grid-cols-2">
      <div className="flex min-h-96 flex-col justify-between bg-ink p-7 text-paper sm:p-11">
        <div className="flex items-baseline justify-between gap-4">
          <p className="eyebrow text-paper/45">Open record</p>
          <span className="eyebrow-sm text-paper/30">00 files</span>
        </div>
        <div className="mt-12">
          <h2 className="display text-[clamp(2.4rem,5vw,4.2rem)]">
            The next collaboration could be{" "}
            <span className="italic text-signal">yours.</span>
          </h2>
          <p className="mt-4 max-w-md text-[0.86rem] leading-relaxed text-paper/60">
            Arrab works across technology, fashion and music. If your idea
            crosses rooms — or refuses to stay in one — the studio is open to a
            conversation.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="btn border-paper bg-paper text-ink hover:border-signal"
          >
            Start a conversation <span aria-hidden="true">↗</span>
          </a>
          <Link
            href="/about"
            className="eyebrow-sm link-line text-paper/70 hover:text-paper"
          >
            About the studio
          </Link>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-10 bg-paper-2 p-7 sm:p-11">
        <div>
          <p className="eyebrow text-ink-3">What the record holds</p>
          <ul className="mt-5">
            {[
              ["Collaborator", "The person, studio or organisation."],
              ["Contribution", "What each side brought to the work."],
              ["Discipline", "Where the collaboration lives in the studio."],
              ["Credits", "Names, roles and ownership, recorded properly."],
              ["Connected work", "Links to the projects that came out of it."],
            ].map(([label, note], index) => (
              <li
                key={label}
                className="grid grid-cols-[auto_1fr] gap-4 border-t border-line py-3"
              >
                <span className="font-mono text-[0.55rem] text-ink-3">
                  0{index + 1}
                </span>
                <span>
                  <span className="block text-[0.9rem] font-medium">
                    {label}
                  </span>
                  <span className="mt-0.5 block text-[0.78rem] leading-relaxed text-ink-3">
                    {note}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="border-t border-line pt-4 text-[0.75rem] leading-relaxed text-ink-3">
          No collaborations have been documented on this site yet. Rather than
          invent a record, the studio is leaving the page open until there is
          real work to show.
        </p>
      </div>
    </div>
  );
}

export default async function CollaborationsPage() {
  const [collaborations, projects, profile] = await Promise.all([
    getPublishedCollaborations(),
    getPublishedProjects(),
    getProfile(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Archive / Collaborations"
        title="Built with others"
        intro="The studio is not a closed room. This is the record of the people, brands and organisations Arrab has worked with — the contribution, the credits and the work that came out of it."
        meta={`${String(collaborations.length).padStart(2, "0")} documented`}
      />

      <div className="wrap pt-6">
        <ArchiveNav active="/collaborations" />
      </div>

      <div className="wrap py-12 sm:py-16">
        {collaborations.length === 0 ? (
          <OpenRecord profile={profile} />
        ) : (
          <div className="space-y-16">
            {collaborations.map((collaboration) => {
              const relatedProjects = projects.filter((project) =>
                collaboration.projectIds.includes(project.id),
              );
              return (
                <article
                  key={collaboration.id}
                  id={collaboration.slug}
                  className="grid scroll-mt-24 gap-8 border-t border-ink pt-6 lg:grid-cols-12 lg:gap-10"
                >
                  <div className="lg:col-span-4">
                    <VisualFrame
                      visual={collaboration.visual}
                      className="aspect-4/3 w-full border border-line"
                      sizes="(min-width: 1024px) 33vw, 100vw"
                    />
                    <p className="eyebrow-sm mt-3 text-ink-3">
                      {formatDate(
                        collaboration.date || collaboration.publishedAt,
                      )}
                    </p>
                  </div>
                  <div className="lg:col-span-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <p className="eyebrow text-signal">
                        {collaboration.disciplines.length > 0
                          ? collaboration.disciplines
                              .map((discipline) => getRoom(discipline).label)
                              .join(" / ")
                          : "Collaboration"}
                      </p>
                      <p className="eyebrow-sm text-ink-3">
                        File {collaboration.slug}
                      </p>
                    </div>
                    <h2 className="display mt-4 text-[clamp(2.2rem,4.5vw,3.8rem)]">
                      {collaboration.collaborator}
                    </h2>
                    <p className="mt-2 font-serif text-xl italic leading-snug text-ink-3">
                      {collaboration.title}
                    </p>
                    <p className="mt-5 max-w-2xl text-[0.92rem] leading-relaxed text-ink-2">
                      {collaboration.summary}
                    </p>

                    {collaboration.body ? (
                      <div className="mt-6">
                        <Markdown content={collaboration.body} />
                      </div>
                    ) : null}

                    <div className="mt-8 grid gap-8 sm:grid-cols-2">
                      {collaboration.contribution ? (
                        <div className="border-t border-line pt-3">
                          <p className="eyebrow-sm text-ink-3">Contribution</p>
                          <p className="mt-2 text-[0.84rem] leading-relaxed text-ink-2">
                            {collaboration.contribution}
                          </p>
                        </div>
                      ) : null}
                      {collaboration.credits.length > 0 ? (
                        <div className="border-t border-line pt-3">
                          <p className="eyebrow-sm text-ink-3">Credits</p>
                          <ul className="mt-2 space-y-1">
                            {collaboration.credits.map((credit, index) => (
                              <li
                                key={`${credit.role}-${index}`}
                                className="text-[0.84rem] text-ink-2"
                              >
                                <span className="text-ink-3">
                                  {credit.role}:
                                </span>{" "}
                                {credit.name}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>

                    {relatedProjects.length > 0 ? (
                      <div className="mt-8 border-t border-line pt-3">
                        <p className="eyebrow-sm text-ink-3">Connected work</p>
                        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                          {relatedProjects.map((project) => (
                            <li key={project.id}>
                              <Link
                                href={`/${project.discipline}/${project.slug}`}
                                className="link-line text-[0.85rem]"
                              >
                                {project.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {collaboration.links.length > 0 ? (
                      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                        {collaboration.links.map((link) => (
                          <li key={`${link.label}-${link.href}`}>
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noreferrer"
                              className="eyebrow-sm arrow-slide inline-flex text-ink hover:text-signal"
                            >
                              {link.label} <span aria-hidden="true">↗</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <section className={cn("border-t border-ink bg-paper-2")}>
        <div className="wrap py-10 sm:py-14">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <p className="eyebrow text-ink-3 lg:col-span-3">
              Also in the archive
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-3 lg:col-span-9">
              <Link
                href="/ideas"
                className="display link-line text-3xl hover:text-signal"
              >
                Ideas & experiments
              </Link>
              <Link
                href="/achievements"
                className="display link-line text-3xl hover:text-signal"
              >
                Achievements
              </Link>
              <Link
                href="/journal"
                className="display link-line text-3xl hover:text-signal"
              >
                Journal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
