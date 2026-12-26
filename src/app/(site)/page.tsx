import Link from "next/link";

import { FeatureCard, EntryCard, ListRow } from "@/components/studio/EntryCard";
import { Marquee } from "@/components/studio/Room";
import { SectionHeading } from "@/components/studio/Section";
import { VisualFrame } from "@/components/studio/VisualFrame";
import { getHomeData } from "@/lib/content/queries";
import type { Article, Idea } from "@/lib/content/schema";
import { articleCard, projectCard } from "@/lib/cards";
import { formatDate } from "@/lib/format";
import { ROOMS, STAGE_LABELS, getRoom } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const data = await getHomeData();
  const {
    profile,
    featured,
    projects,
    ideas,
    articles,
    collaborations,
    achievements,
  } = data;
  const lead = featured[0];
  const secondary = featured.slice(1, 3);
  const hasRecognition = collaborations.length > 0 || achievements.length > 0;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="wrap pt-7 sm:pt-9">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
            <p className="eyebrow flex items-center gap-2 text-ink-3">
              <span className="status-dot text-signal" aria-hidden="true" />
              Independent creative technology studio
            </p>
            <p className="eyebrow-sm text-ink-3">
              Vol. 01 — Three rooms, one archive
            </p>
            <p className="eyebrow-sm hidden text-ink-3 md:block">
              Open for collaborations
            </p>
          </div>

          <div className="relative mt-6 sm:mt-8">
            <h1 className="ml-[-0.045em] whitespace-nowrap text-[clamp(4.9rem,25vw,25rem)] font-semibold uppercase leading-[0.72] tracking-[-0.075em] text-ink">
              Arrab
              <span className="text-signal">.</span>
            </h1>
            <div className="mt-8 grid gap-8 border-t border-ink pt-5 md:grid-cols-12 md:gap-6">
              <p className="display-italic max-w-xl text-[clamp(1.8rem,3.5vw,3.1rem)] leading-[1.02] md:col-span-6">
                Ideas don&rsquo;t need to stay in one discipline.
              </p>
              <div className="md:col-span-4 md:col-start-9">
                <p className="max-w-sm text-[0.9rem] leading-relaxed text-ink-2">
                  {profile.positioning}
                </p>
                <p className="mt-3 max-w-sm text-[0.82rem] leading-relaxed text-ink-3">
                  {profile.intro}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link href="#rooms" className="btn">
                    Enter the studio
                    <span aria-hidden="true">↓</span>
                  </Link>
                  <Link href="/about" className="btn btn-ghost">
                    About Arrab
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <dl className="mt-9 grid grid-cols-2 border-t border-line sm:grid-cols-4">
            {[
              { label: "Rooms", value: "03" },
              {
                label: "Projects filed",
                value: String(projects.length).padStart(2, "0"),
              },
              {
                label: "Open experiments",
                value: String(ideas.length).padStart(2, "0"),
              },
              {
                label: "Journal entries",
                value: String(articles.length).padStart(2, "0"),
              },
            ].map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  "flex items-baseline justify-between gap-3 py-3 pr-4",
                  index > 0 && "sm:border-l sm:border-line sm:pl-4",
                  index % 2 === 1 && "border-l border-line pl-4 sm:pl-4",
                )}
              >
                <dt className="eyebrow-sm text-ink-3">{stat.label}</dt>
                <dd className="font-mono text-sm tabular-nums text-ink">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Marquee />

      {/* Studio statement */}
      <section className="wrap py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <p className="eyebrow text-ink-3">Studio statement</p>
            <div className="mt-5 hidden h-px w-full bg-line lg:block" />
            <p className="mt-5 max-w-[18rem] text-[0.76rem] leading-relaxed text-ink-3">
              Arrab is one studio with three rooms and a shared archive. The
              work moves between them.
            </p>
          </div>
          <div className="lg:col-span-9">
            <p className="display max-w-5xl text-[clamp(2.1rem,4.4vw,4.2rem)] leading-[1.03]">
              {profile.statement}
            </p>
            <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {profile.philosophy.slice(0, 4).map((item, index) => (
                <div key={item} className="border-t border-line pt-3">
                  <span className="eyebrow-sm text-signal">0{index + 1}</span>
                  <p className="mt-2.5 max-w-md text-[0.84rem] leading-relaxed text-ink-3">
                    {item}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="eyebrow-sm arrow-slide mt-9 inline-flex text-ink hover:text-signal"
            >
              Read the studio philosophy <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* The three rooms */}
      <section
        id="rooms"
        className="scroll-mt-20 border-y border-ink bg-paper-2"
      >
        <div className="wrap pt-12 pb-14 sm:pt-16 sm:pb-20">
          <SectionHeading
            eyebrow="The studio floor"
            title="Three rooms. One practice."
            description="Each room has its own temperament, tools and visual language. The archive connects them."
            href="/about"
            linkLabel="Inside the studio"
          />

          <div className="mt-8 grid border border-ink md:grid-cols-3">
            {ROOMS.map((room, index) => {
              const roomProjects = projects.filter(
                (project) => project.discipline === room.key,
              );
              const latest = roomProjects[0];

              return (
                <Link
                  key={room.key}
                  href={room.href}
                  className={cn(
                    "group flex flex-col border-ink transition-colors duration-500",
                    room.tone,
                    index > 0 && "border-t md:border-l md:border-t-0",
                  )}
                >
                  <div className="flex min-h- flex-col justify-between bg-(--tone) p-5 text-(--tone-ink) sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="eyebrow-sm opacity-55">
                        Room {room.index}
                      </span>
                      <span className="eyebrow-sm opacity-55">
                        {String(roomProjects.length).padStart(2, "0")} files
                      </span>
                    </div>
                    <div className="mt-10">
                      <h3 className="display text-[2.8rem] leading-none sm:text-[3.3rem]">
                        {room.label}
                      </h3>
                      <p className="mt-2 max-w-[16rem] text-[0.8rem] leading-relaxed opacity-65">
                        {room.tagline}
                      </p>
                    </div>
                    <div className="mt-7 flex items-center justify-between gap-4 border-t border-(--tone-line) pt-3">
                      <span className="eyebrow-sm truncate opacity-75">
                        {latest ? latest.title : "Room open"}
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      >
                        ↗
                      </span>
                    </div>
                  </div>
                  <VisualFrame
                    visual={{
                      art: room.art,
                      seed: `door-${room.key}`,
                      image: "",
                      alt: `Abstract artwork for the ${room.label} room`,
                      caption: "",
                    }}
                    className="aspect-5/4 w-full border-t border-ink"
                    sizes="(min-width: 768px) 33vw, 100vw"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured work */}
      <section className="wrap py-16 sm:py-24">
        <SectionHeading
          eyebrow="Selected files"
          title="Work from across the studio"
          description="Projects, collections and compositions currently on the studio table."
          href="/archive"
          linkLabel="Open the archive"
        />

        {lead ? (
          <div className="mt-10">
            <FeatureCard entry={projectCard(lead, 0)} />
            {secondary.length > 0 ? (
              <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2">
                {secondary.map((project, index) => (
                  <EntryCard
                    key={project.id}
                    entry={projectCard(project, index + 1)}
                    showTags
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-10 border border-dashed border-line p-10 text-center">
            <p className="display text-3xl">
              The first files are being prepared.
            </p>
            <p className="mt-3 text-sm text-ink-3">
              Projects will appear here as they are published.
            </p>
          </div>
        )}
      </section>

      {/* Currently exploring */}
      <section className="border-y border-ink bg-paper-2">
        <div className="wrap py-14 sm:py-20">
          <SectionHeading
            eyebrow="Currently exploring"
            title="Open questions, live files"
            description="Not everything becomes a project. Some of it stays a question for a while."
            href="/ideas"
            linkLabel="All ideas & experiments"
          />

          {ideas.length > 0 ? (
            <div className="mt-8 grid gap-x-10 md:grid-cols-2">
              {ideas.map((idea: Idea, index) => (
                <Link
                  key={idea.id}
                  href={`/ideas/${idea.slug}`}
                  className="group grid grid-cols-[5.5rem_1fr] gap-4 border-t border-line py-5 sm:grid-cols-[7rem_1fr] sm:gap-5 sm:py-6"
                >
                  <VisualFrame
                    visual={idea.visual}
                    className="aspect-square w-full border border-line"
                    sizes="120px"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="eyebrow-sm text-ink-3">
                        {getRoom(idea.discipline).label} /{" "}
                        {STAGE_LABELS[idea.stage]}
                      </span>
                      <span className="eyebrow-sm text-ink-3">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-[1.45rem] leading-[1.08] tracking-[-0.02em] transition-colors group-hover:text-signal sm:text-[1.65rem]">
                      {idea.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 max-w-md text-[0.8rem] leading-relaxed text-ink-3">
                      {idea.summary}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-sm text-ink-3">
                The next experiment is still on the table. Check back soon.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Collaborations & recognition */}
      <section className="wrap pb-16 sm:pb-24">
        <div className="grid border border-ink lg:grid-cols-[1.35fr_1fr]">
          <div className="flex min-h-84 flex-col justify-between bg-ink p-7 text-paper sm:p-10">
            <div className="flex items-baseline justify-between gap-4">
              <p className="eyebrow text-paper/45">
                Collaborations & recognition
              </p>
              <span className="eyebrow-sm text-paper/35">Archive</span>
            </div>
            <div className="mt-10">
              <h2 className="display text-[clamp(2.4rem,5vw,4.2rem)]">
                The studio is <span className="italic text-signal">open.</span>
              </h2>
              <p className="mt-4 max-w-md text-[0.86rem] leading-relaxed text-paper/60">
                Arrab is building a record of the people, brands and
                organisations it works with — and the milestones along the way.
                If your idea crosses rooms, start a conversation.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="btn border-paper bg-paper text-ink hover:border-signal"
              >
                Collaborate with Arrab
                <span aria-hidden="true">↗</span>
              </a>
              <Link
                href="/achievements"
                className="eyebrow-sm link-line text-paper/70 hover:text-paper"
              >
                Milestones archive
              </Link>
            </div>
          </div>

          <div className="grid grid-rows-3 divide-y divide-line bg-paper-2">
            {hasRecognition ? (
              <>
                {collaborations.slice(0, 1).map((collaboration) => (
                  <Link
                    key={collaboration.id}
                    href="/collaborations"
                    className="group flex flex-col justify-between p-6"
                  >
                    <span className="eyebrow-sm text-ink-3">Collaboration</span>
                    <span className="mt-3 font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                      {collaboration.collaborator}
                    </span>
                    <span className="mt-2 text-xs text-ink-3">
                      {collaboration.title}
                    </span>
                  </Link>
                ))}
                {achievements.slice(0, 1).map((achievement) => (
                  <Link
                    key={achievement.id}
                    href="/achievements"
                    className="group flex flex-col justify-between p-6"
                  >
                    <span className="eyebrow-sm text-ink-3">Milestone</span>
                    <span className="mt-3 font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                      {achievement.title}
                    </span>
                    <span className="mt-2 text-xs text-ink-3">
                      {formatDate(achievement.date)}
                    </span>
                  </Link>
                ))}
                <Link
                  href="/collaborations"
                  className="group flex flex-col justify-between p-6"
                >
                  <span className="eyebrow-sm text-ink-3">The record</span>
                  <span className="mt-3 font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                    People & milestones
                  </span>
                  <span className="eyebrow-sm arrow-slide mt-2 text-ink-3">
                    View archive <span aria-hidden="true">↗</span>
                  </span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/collaborations"
                  className="group flex flex-col justify-between p-6"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="eyebrow-sm text-ink-3">
                      Collaborations documented
                    </span>
                    <span className="eyebrow-sm text-ink-3">00</span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                      An open record.
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-ink-3 transition-transform group-hover:translate-x-0.5"
                    >
                      ↗
                    </span>
                  </div>
                </Link>
                <Link
                  href="/achievements"
                  className="group flex flex-col justify-between p-6"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="eyebrow-sm text-ink-3">
                      Milestones recorded
                    </span>
                    <span className="eyebrow-sm text-ink-3">00</span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                      The record starts here.
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-ink-3 transition-transform group-hover:translate-x-0.5"
                    >
                      ↗
                    </span>
                  </div>
                </Link>
                <Link
                  href="/archive"
                  className="group flex flex-col justify-between p-6"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="eyebrow-sm text-ink-3">
                      Studio archive
                    </span>
                    <span className="eyebrow-sm text-ink-3">Open</span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <span className="font-serif text-2xl leading-tight transition-colors group-hover:text-signal">
                      Ideas, notes, work in progress.
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-ink-3 transition-transform group-hover:translate-x-0.5"
                    >
                      ↗
                    </span>
                  </div>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="border-t border-ink">
        <div className="wrap py-14 sm:py-20">
          <Link href="/about" className="group grid gap-8 lg:grid-cols-12">
            <p className="eyebrow text-ink-3 lg:col-span-3">
              A studio is a place to think out loud
            </p>
            <div className="lg:col-span-9">
              <p className="display max-w-5xl text-[clamp(2.4rem,6vw,6rem)] leading-[0.98] transition-colors duration-300 group-hover:text-signal">
                Come in. Stay curious. Look around.
              </p>
              <p className="eyebrow-sm arrow-slide mt-8 text-ink">
                About the studio <span aria-hidden="true">↗</span>
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
