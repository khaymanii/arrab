import { ProfileForm } from "@/components/admin/ProfileForm";
import { RemoveSamples } from "@/components/admin/RemoveSamples";
import { authConfiguration } from "@/lib/auth";
import { getAdminOverview } from "@/lib/content/queries";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const { profile, counts } = await getAdminOverview();
  const auth = authConfiguration();

  return (
    <div className="mx-auto max-w-6xl">
      <header className="border-b border-line pb-5">
        <p className="eyebrow text-ink-3">Studio desk / Configuration</p>
        <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">Settings</h1>
        <p className="mt-2 max-w-2xl text-[0.85rem] leading-relaxed text-ink-3">
          The studio profile feeds the homepage, About page, footer, search metadata and social cards.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <ProfileForm profile={profile} />

        <aside className="space-y-6 lg:sticky lg:top-6">
          <section className="border border-line bg-paper-2/25 p-4">
            <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Sample content</h2>
            <p className="mt-2 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-ink-3">
              {counts.samples} file{counts.samples === 1 ? "" : "s"} flagged
            </p>
            <div className="mt-3">
              {counts.samples > 0 ? (
                <RemoveSamples count={counts.samples} />
              ) : (
                <p className="text-[0.78rem] leading-relaxed text-ink-3">No sample content remains. The studio is entirely yours.</p>
              )}
            </div>
          </section>

          <section className="border border-line p-4">
            <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">Deployment</h2>
            <dl className="mt-3 space-y-2 text-[0.75rem]">
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <dt className="text-ink-3">Environment</dt>
                <dd className="font-mono text-[0.65rem]">{process.env.NODE_ENV}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <dt className="text-ink-3">Content folder</dt>
                <dd className="max-w-[10rem] truncate font-mono text-[0.65rem]" title={process.env.CONTENT_DIR ?? "content"}>
                  {process.env.CONTENT_DIR ?? "content"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-ink-3">Admin auth</dt>
                <dd className="font-mono text-[0.65rem]">{auth.configured ? "configured" : "not configured"}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-3">
              Content and uploads are written to disk. In production, mount a persistent volume and point{" "}
              <code className="font-mono text-[0.68rem] text-ink">CONTENT_DIR</code> at it.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
