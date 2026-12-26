import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/studio/JsonLd";
import { PageHeader } from "@/components/studio/Section";
import { VisualFrame } from "@/components/studio/VisualFrame";
import { getProfile } from "@/lib/content/store";
import { ROOMS } from "@/lib/rooms";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About the Studio",
  description:
    "Arrab is an independent creative technology studio exploring ideas across technology, fashion and music. One studio, three rooms, a shared archive.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Arrab",
    description:
      "An independent creative technology studio exploring ideas across technology, fashion and music.",
    url: "/about",
    images: [
      {
        url: "/api/og?title=About%20Arrab&label=One%20studio%2C%20three%20rooms&kind=studio",
        width: 1200,
        height: 630,
      },
    ],
  },
};

const IS_LIST = [
  "An independent creative technology studio.",
  "A place where technology, fashion and music meet.",
  "A publishing practice: essays, notes and research.",
  "A living archive of ideas, experiments and process.",
  "An open structure for collaborators and future residents.",
  "A 2D studio designed to grow into a 3D one.",
];

const IS_NOT_LIST = [
  "A conventional software development agency.",
  "A fashion brand with a seasonal calendar.",
  "A music label or streaming platform.",
  "A personal portfolio for a single discipline.",
  "A finished thing with a fixed shape.",
];

export default async function AboutPage() {
  const profile = await getProfile();

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Arrab",
          description: profile.positioning,
          url: absoluteUrl("/"),
          email: profile.email,
          knowsAbout: [
            "Technology",
            "Fashion",
            "Music",
            "Creative technology",
            "Digital design",
          ],
          slogan: profile.tagline,
        }}
      />

      <PageHeader
        eyebrow="About / Studio"
        title="A place for ideas that cross rooms"
        intro={profile.positioning}
        meta={`${profile.location} · Independent`}
      />

      <section className="wrap py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="eyebrow text-ink-3">The studio</p>
            <div className="mt-5 hidden h-px w-full bg-line lg:block" />
            <p className="mt-5 max-w-[18rem] font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.08em] text-ink-3">
              One studio
              <br />
              Three creative rooms
              <br />
              One shared archive
            </p>
          </div>
          <div className="lg:col-span-9">
            <p className="display max-w-4xl text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.02]">
              {profile.statement}
            </p>
            <p className="mt-8 max-w-2xl text-[1rem] leading-relaxed text-ink-2">
              {profile.intro}
            </p>
            <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-ink-3">
              Arrab is not built around a single output. It is built around a
              way of working: follow the idea, use whatever discipline it needs,
              document the process, and leave the archive open enough for the
              next person to add to it.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-ink bg-paper-2">
        <div className="wrap py-12 sm:py-16">
          <div className="grid gap-px border border-ink bg-ink md:grid-cols-2">
            <div className="bg-paper p-6 sm:p-9">
              <p className="eyebrow text-signal">Arrab is</p>
              <ul className="mt-6">
                {IS_LIST.map((item) => (
                  <li
                    key={item}
                    className="flex items-baseline gap-3 border-t border-line py-3 text-[0.9rem] text-ink-2"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 shrink-0 bg-signal"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-paper p-6 sm:p-9">
              <p className="eyebrow text-ink-3">Arrab is not</p>
              <ul className="mt-6">
                {IS_NOT_LIST.map((item) => (
                  <li
                    key={item}
                    className="flex items-baseline gap-3 border-t border-line py-3 text-[0.9rem] text-ink-3"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-2 shrink-0 bg-ink-3"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="principles" className="wrap scroll-mt-24 py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="eyebrow text-ink-3">Principles</p>
            <p className="mt-4 max-w-68 text-[0.8rem] leading-relaxed text-ink-3">
              Four working beliefs that shape how the studio makes decisions.
            </p>
          </div>
          <div className="lg:col-span-9">
            <ol>
              {profile.philosophy.map((principle, index) => (
                <li
                  key={principle}
                  className="grid gap-4 border-t border-line py-7 sm:grid-cols-[4rem_1fr] sm:gap-8"
                >
                  <span className="font-mono text-[0.68rem] text-signal">
                    0{index + 1}
                  </span>
                  <p className="display max-w-3xl text-[clamp(1.55rem,3vw,2.5rem)] leading-[1.12]">
                    {principle}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-y border-ink">
        <div className="wrap py-12 sm:py-16">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="eyebrow text-ink-3">Three rooms, one practice</p>
            <Link
              href="/archive"
              className="eyebrow-sm arrow-slide text-ink hover:text-signal"
            >
              Explore the archive <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {ROOMS.map((room) => (
              <Link key={room.key} href={room.href} className="group block">
                <VisualFrame
                  visual={{
                    art: room.art,
                    seed: `about-${room.key}`,
                    image: "",
                    alt: `Abstract artwork for the ${room.label} room`,
                    caption: "",
                  }}
                  className="aspect-4/3 w-full border border-line"
                />
                <div className="mt-3 flex items-baseline justify-between border-t border-line pt-2">
                  <h2 className="font-serif text-2xl transition-colors group-hover:text-signal">
                    {room.label}
                  </h2>
                  <span className="eyebrow-sm text-ink-3">
                    Room {room.index}
                  </span>
                </div>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-3">
                  {room.tagline}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="eyebrow text-ink-3">How the studio works</p>
          </div>
          <div className="lg:col-span-9">
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {[
                [
                  "Make",
                  "Start with a prototype, not a proposal. The fastest way to understand an idea is to build a rough version of it.",
                ],
                [
                  "Document",
                  "Record the references, decisions and dead ends. The archive is part of the work, not marketing for it.",
                ],
                [
                  "Connect",
                  "Let projects, essays and experiments reference each other. The interesting work usually sits between disciplines.",
                ],
                [
                  "Open",
                  "Keep the structure open to collaborators. A studio grows by hosting other people's ideas, not by owning every room.",
                ],
              ].map(([title, description], index) => (
                <div key={title} className="border-t border-line pt-4">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-serif text-2xl">{title}</h3>
                    <span className="font-mono text-[0.58rem] text-ink-3">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="mt-2 max-w-sm text-[0.82rem] leading-relaxed text-ink-3">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="scroll-mt-24 border-t border-ink bg-ink text-paper"
      >
        <div className="wrap py-12 sm:py-16">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <p className="eyebrow text-paper/45">Studio invitation</p>
              <h2 className="display mt-5 max-w-2xl text-[clamp(2.6rem,5.5vw,5rem)]">
                Bring a question. Leave with a direction.
              </h2>
              <p className="mt-5 max-w-md text-[0.9rem] leading-relaxed text-paper/60">
                {profile.availability}
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-8 inline-flex items-baseline gap-3 border-b border-paper/30 pb-1 text-lg transition-colors hover:border-signal hover:text-signal sm:text-2xl"
              >
                {profile.email} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-t border-paper/15 pt-6 lg:grid-cols-1">
              {[
                ["Studio", "Independent"],
                ["Disciplines", "Technology / Fashion / Music"],
                ["Location", profile.location],
                ["Status", "Open for collaborations"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 border-b border-paper/10 pb-3"
                >
                  <dt className="eyebrow-sm text-paper/40">{label}</dt>
                  <dd className="text-right text-[0.82rem] text-paper/80">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
