import { MediaManager } from "@/components/admin/MediaManager";
import { getMedia } from "@/lib/content/store";

export const metadata = { title: "Media" };

export default async function AdminMediaPage() {
  const media = await getMedia();

  return (
    <div className="mx-auto max-w-6xl">
      <header className="border-b border-line pb-5">
        <p className="eyebrow text-ink-3">Studio desk / Library</p>
        <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">Media</h1>
        <p className="mt-2 max-w-2xl text-[0.85rem] leading-relaxed text-ink-3">
          Upload images, audio and video once, then choose them from any artwork, gallery, product or audio field. Files
          are stored in Postgres and served from{" "}
          <code className="font-mono text-[0.72rem] text-ink">/uploads/…</code>.
        </p>
      </header>

      <div className="mt-6">
        <MediaManager initial={media} />
      </div>
    </div>
  );
}
