import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/studio/Section";
import { SearchForm } from "@/components/studio/SearchForm";
import { getSearchSuggestions, searchContent } from "@/lib/content/queries";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the Arrab archive: projects, journal entries and ideas across three rooms.",
  robots: { index: false, follow: true },
};

const KIND_LABELS = {
  projects: "Project",
  articles: "Journal",
  ideas: "Idea",
  collaborations: "Collaboration",
  achievements: "Milestone",
} as const;

export default async function SearchPage(props: PageProps<"/search">) {
  const searchParams = await props.searchParams;
  const raw = Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q;
  const query = (raw ?? "").trim();
  const results = query ? await searchContent(query) : [];
  const suggestions = query ? [] : await getSearchSuggestions();

  return (
    <div>
      <PageHeader
        eyebrow="Search / Studio index"
        title="Find a file"
        intro="The archive is connected but not always linear. Search across projects, essays and experiments — or follow a suggestion."
        meta={query ? `${results.length} results` : "Archive search"}
      />

      <div className="wrap py-10 sm:py-14">
        <SearchForm defaultValue={query} autoFocus={!query} />
      </div>

      {query ? (
        <section className="wrap pb-16 sm:pb-24">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-ink pt-4">
            <p className="eyebrow text-ink-3">
              Results for <span className="text-ink">“{query}”</span>
            </p>
            <p className="eyebrow-sm text-ink-3">
              {results.length} {results.length === 1 ? "file" : "files"}
            </p>
          </div>

          {results.length > 0 ? (
            <ol className="mt-2">
              {results.map((result, index) => (
                <li key={`${result.kind}-${result.id}`}>
                  <Link
                    href={result.href}
                    className="group grid gap-3 border-t border-line py-5 transition-colors hover:border-ink sm:grid-cols-12 sm:gap-6 sm:py-6"
                  >
                    <span className="eyebrow-sm text-ink-3 sm:col-span-1">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="sm:col-span-5">
                      <p className="eyebrow-sm text-signal">
                        {KIND_LABELS[result.kind]} / {result.meta}
                      </p>
                      <h2 className="mt-2 font-serif text-[1.7rem] leading-[1.1] transition-colors group-hover:text-signal">
                        {result.title}
                      </h2>
                    </div>
                    <p className="max-w-lg text-[0.8rem] leading-relaxed text-ink-3 sm:col-span-5">{result.summary}</p>
                    <span
                      aria-hidden="true"
                      className="hidden justify-self-end text-sm text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal sm:col-span-1 sm:block"
                    >
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-8 border border-dashed border-line p-8 sm:p-12">
              <p className="eyebrow text-signal">No matching files</p>
              <h2 className="display mt-4 text-[clamp(2rem,4vw,3rem)]">Nothing in the archive under that name.</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-3">
                Try a broader term — a discipline, a material, a year. Or browse the rooms directly.
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link href="/archive" className="btn btn-ghost">
                  Open the archive
                </Link>
                <Link href="/technology" className="eyebrow-sm link-line self-center text-ink-3 hover:text-ink">
                  Technology
                </Link>
                <Link href="/fashion" className="eyebrow-sm link-line self-center text-ink-3 hover:text-ink">
                  Fashion
                </Link>
                <Link href="/music" className="eyebrow-sm link-line self-center text-ink-3 hover:text-ink">
                  Music
                </Link>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="wrap pb-16 sm:pb-24">
          <div className="grid gap-12 border-t border-ink pt-6 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="eyebrow text-ink-3">Try a file</p>
            </div>
            <div className="lg:col-span-9">
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {suggestions.map((suggestion, index) => (
                  <li key={suggestion.href}>
                    <Link
                      href={suggestion.href}
                      className="group flex items-baseline justify-between gap-4 border-t border-line py-3"
                    >
                      <span className="text-[0.92rem] transition-colors group-hover:text-signal">
                        {suggestion.label}
                      </span>
                      <span className="font-mono text-[0.55rem] text-ink-3">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-10 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
                {[
                  ["Rooms", "Search by discipline or subject.", "/archive"],
                  ["Achievements", "Milestones, launches and recognition.", "/achievements"],
                  ["Ideas", "Open questions and experiments.", "/ideas"],
                ].map(([title, note, href]) => (
                  <Link key={title} href={href} className="group">
                    <p className="eyebrow-sm text-ink-3">{title}</p>
                    <p className="mt-2 text-[0.82rem] leading-relaxed text-ink-3">{note}</p>
                    <span className="eyebrow-sm arrow-slide mt-3 inline-flex text-ink group-hover:text-signal">
                      Browse <span aria-hidden="true">↗</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
