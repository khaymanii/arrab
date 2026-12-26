import type { Metadata } from "next";

import { ArchiveNav } from "@/components/studio/ArchiveNav";
import { Markdown } from "@/components/studio/Markdown";
import { PageHeader } from "@/components/studio/Section";
import { VisualFrame } from "@/components/studio/VisualFrame";
import { getPublishedAchievements } from "@/lib/content/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Achievements & Milestones",
  description:
    "A chronological record of studio milestones: launches, publications, partnerships, exhibitions and recognitions.",
  alternates: { canonical: "/achievements" },
  openGraph: {
    title: "Achievements & Milestones — Arrab",
    description: "A chronological record of studio milestones.",
    url: "/achievements",
    images: [
      {
        url: "/api/og?title=Achievements&label=The%20studio%20record&kind=studio",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default async function AchievementsPage() {
  const achievements = await getPublishedAchievements();

  const groups = new Map<string, typeof achievements>();
  for (const achievement of achievements) {
    const year =
      (achievement.date || achievement.publishedAt || "").slice(0, 4) ||
      "Undated";
    groups.set(year, [...(groups.get(year) ?? []), achievement]);
  }
  const years = [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <div>
      <PageHeader
        eyebrow="Archive / Achievements"
        title="The studio record"
        intro="Launches, publications, partnerships, exhibitions and recognitions — kept in chronological order. A milestone is recorded when it actually happens."
        meta={`${String(achievements.length).padStart(2, "0")} recorded`}
      />

      <div className="wrap pt-6">
        <ArchiveNav active="/achievements" />
      </div>

      <div className="wrap py-12 sm:py-16">
        {achievements.length === 0 ? (
          <div className="grid gap-10 border-t border-ink pt-6 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="eyebrow text-ink-3">Timeline</p>
              <p className="mt-3 font-mono text-3xl tabular-nums">00</p>
              <p className="mt-2 max-w-60 text-[0.8rem] leading-relaxed text-ink-3">
                Nothing has been invented to fill this page. It will grow with
                the studio.
              </p>
            </div>
            <div className="lg:col-span-9">
              <div className="relative border-l border-line pl-6 sm:pl-10">
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute left-[-1.72rem] top-2 h-2 w-2 rounded-full bg-signal sm:left-[-2.72rem]"
                  />
                  <p className="eyebrow-sm text-ink-3">Ongoing</p>
                  <h2 className="display mt-4 max-w-3xl text-[clamp(2.3rem,5vw,4.4rem)]">
                    The record starts when there is something real to record.
                  </h2>
                  <p className="mt-5 max-w-xl text-[0.92rem] leading-relaxed text-ink-2">
                    Arrab is at the beginning of its public life. Product
                    launches, publications, partnerships, exhibitions and
                    recognitions will be documented here as they happen — with
                    dates, context and links to the work.
                  </p>
                  <div className="mt-8 grid gap-6 border-t border-line pt-5 sm:grid-cols-3">
                    {[
                      [
                        "Launches",
                        "Products and projects released into the world.",
                      ],
                      ["Publications", "Writing, features and printed work."],
                      ["Recognition", "Awards, selections and invitations."],
                    ].map(([label, note]) => (
                      <div key={label}>
                        <p className="eyebrow-sm text-ink-3">{label}</p>
                        <p className="mt-2 text-[0.78rem] leading-relaxed text-ink-3">
                          {note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-16">
            {years.map(([year, entries]) => (
              <section
                key={year}
                className="grid gap-8 border-t border-ink pt-6 lg:grid-cols-12"
              >
                <div className="lg:col-span-3">
                  <h2 className="font-serif text-[clamp(3rem,6vw,5rem)] leading-none tracking-[-0.03em]">
                    {year}
                  </h2>
                  <p className="eyebrow-sm mt-2 text-ink-3">
                    {entries.length}{" "}
                    {entries.length === 1 ? "milestone" : "milestones"}
                  </p>
                </div>
                <div className="lg:col-span-9">
                  <ol className="relative border-l border-line pl-6 sm:pl-10">
                    {entries.map((achievement) => (
                      <li
                        key={achievement.id}
                        id={achievement.slug}
                        className="relative scroll-mt-24 pb-12 last:pb-0"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-[-1.72rem] top-2 h-2 w-2 rounded-full bg-signal sm:left-[-2.72rem]"
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <p className="eyebrow-sm text-ink-3">
                            {formatDate(
                              achievement.date || achievement.publishedAt,
                            )}
                          </p>
                          <p className="eyebrow-sm text-ink-3">
                            {achievement.category}
                          </p>
                        </div>
                        <h3 className="display mt-3 text-[clamp(1.9rem,3.5vw,3rem)]">
                          {achievement.title}
                        </h3>
                        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-ink-2">
                          {achievement.summary}
                        </p>
                        {achievement.body ? (
                          <div className="mt-4">
                            <Markdown content={achievement.body} />
                          </div>
                        ) : null}
                        {achievement.visual.image || achievement.visual.art ? (
                          <VisualFrame
                            visual={achievement.visual}
                            className="mt-5 aspect-16/7 w-full max-w-2xl border border-line"
                            sizes="(min-width: 1024px) 50vw, 100vw"
                          />
                        ) : null}
                        {achievement.externalUrl ? (
                          <a
                            href={achievement.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="eyebrow-sm arrow-slide mt-4 inline-flex text-ink hover:text-signal"
                          >
                            External reference <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
