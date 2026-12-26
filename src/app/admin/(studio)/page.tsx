import Link from "next/link";

import { Notice } from "@/components/admin/fields";
import { getAdminOverview } from "@/lib/content/queries";
import { KIND_LABELS } from "@/lib/content/schema";
import { formatDateShort } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/rooms";
import { cn } from "@/lib/utils";

export const metadata = { title: "Overview" };

const STATUS_STYLES: Record<string, string> = {
  published: "border-tech text-tech-deep bg-tech-soft",
  draft: "border-line text-ink-2 bg-paper-2",
  archived: "border-line text-ink-3 bg-transparent",
};

export default async function AdminOverviewPage() {
  const { profile, recent, counts } = await getAdminOverview();

  const stats = [
    { label: "Projects", value: counts.projects, href: "/admin/projects" },
    { label: "Journal", value: counts.articles, href: "/admin/articles" },
    { label: "Ideas", value: counts.ideas, href: "/admin/ideas" },
    { label: "Drafts", value: counts.drafts, href: "/admin/projects" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
        <div>
          <p className="eyebrow text-ink-3">Studio desk</p>
          <h1 className="display mt-3 text-[clamp(2.6rem,5vw,4.2rem)]">Overview</h1>
          <p className="mt-3 max-w-xl text-[0.85rem] leading-relaxed text-ink-3">
            {counts.published} published · {counts.drafts} in draft · {counts.published + counts.drafts} files total.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/projects/new" className="btn">
            New project
          </Link>
          <Link href="/admin/articles/new" className="btn btn-ghost">
            New journal entry
          </Link>
        </div>
      </header>

      {profile.sampleContent || counts.samples > 0 ? (
        <div className="mt-6">
          <Notice tone="warning">
            <span className="font-medium">Sample content is still on the site.</span> Every seeded file is marked{" "}
            <code className="font-mono text-[0.72rem]">sample: true</code>. Edit or delete it, or{" "}
            <Link href="/admin/settings" className="underline decoration-signal underline-offset-2">
              remove all sample content
            </Link>{" "}
            when your own work is ready.
          </Notice>
        </div>
      ) : null}

      <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Content counts">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group border border-line bg-paper-2/40 p-5 transition-colors hover:border-ink hover:bg-paper-2"
          >
            <p className="eyebrow-sm text-ink-3">{stat.label}</p>
            <p className="mt-3 font-serif text-5xl leading-none tracking-[-0.03em]">{String(stat.value).padStart(2, "0")}</p>
            <p className="mt-4 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3 transition-colors group-hover:text-signal">
              Manage →
            </p>
          </Link>
        ))}
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section>
          <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-2">
            <h2 className="eyebrow text-ink">Recently touched</h2>
            <span className="eyebrow-sm text-ink-3">Updated</span>
          </div>

          {recent.length === 0 ? (
            <p className="mt-6 text-[0.85rem] text-ink-3">
              No content yet. Start with a{" "}
              <Link href="/admin/projects/new" className="underline decoration-signal underline-offset-2">
                project
              </Link>
              .
            </p>
          ) : (
            <ul>
              {recent.map(({ kind, entry }) => (
                <li key={`${kind}-${entry.id}`} className="border-b border-line">
                  <Link
                    href={`/admin/${kind}/${entry.id}`}
                    className="group grid gap-2 py-3.5 sm:grid-cols-[minmax(0,1fr)_7rem_5.5rem_4.5rem] sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-serif text-lg leading-tight transition-colors group-hover:text-signal">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-3">
                        {KIND_LABELS[kind]}
                        {entry.sample ? " · sample" : ""}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "w-fit border px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.1em]",
                        STATUS_STYLES[entry.status],
                      )}
                    >
                      {STATUS_LABELS[entry.status]}
                    </span>
                    <span className="font-mono text-[0.6rem] text-ink-3">{entry.featured ? "Featured" : "—"}</span>
                    <span className="font-mono text-[0.6rem] tabular-nums text-ink-3">{formatDateShort(entry.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-8">
          <section className="border border-line bg-paper-2/40 p-5">
            <h2 className="eyebrow text-ink-3">Archive & rooms</h2>
            <dl className="mt-3">
              {[
                ["Collaborations", counts.collaborations, "/admin/collaborations"],
                ["Milestones", counts.achievements, "/admin/achievements"],
                ["Published", counts.published, "/admin/projects"],
                ["Sample files", counts.samples, "/admin/settings"],
              ].map(([label, value, href]) => (
                <div key={String(label)} className="flex items-baseline justify-between gap-4 border-b border-line py-2">
                  <dt className="text-[0.78rem] text-ink-3">{label}</dt>
                  <dd>
                    <Link href={String(href)} className="font-mono text-[0.75rem] tabular-nums text-ink hover:text-signal">
                      {String(value).padStart(2, "0")}
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
            <Link href="/admin/settings" className="eyebrow-sm arrow-slide mt-4 inline-flex text-ink hover:text-signal">
              Studio settings <span aria-hidden="true">↗</span>
            </Link>
          </section>

          <section className="border border-line p-5">
            <h2 className="eyebrow text-ink-3">How content is stored</h2>
            <p className="mt-3 text-[0.78rem] leading-relaxed text-ink-3">
              Content is saved as JSON in <code className="font-mono text-[0.7rem] text-ink">content/</code>, and uploads
              live in <code className="font-mono text-[0.7rem] text-ink">public/uploads/</code>. Both need a persistent
              filesystem in production — see the README.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
