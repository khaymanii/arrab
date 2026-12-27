import type { MediaRef } from "@/lib/content/schema";
import { isDirectAudio, isDirectVideo } from "@/lib/embeds";
import { cn } from "@/lib/utils";

export function MediaGallery({
  items,
  className,
}: {
  items: MediaRef[];
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {items.map((item, index) => (
        <figure
          key={`${item.url}-${index}`}
          className={cn(
            "border border-line bg-paper-2",
            items.length === 1 && "sm:col-span-2",
          )}
        >
          {item.kind === "video" || isDirectVideo(item.url) ? (
            <video
              src={item.url}
              controls
              preload="metadata"
              className="aspect-video w-full bg-ink object-cover"
            >
              Your browser does not support embedded video.
            </video>
          ) : item.kind === "audio" || isDirectAudio(item.url) ? (
            <div className="p-6">
              <audio src={item.url} controls preload="none" className="w-full">
                Your browser does not support audio playback.
              </audio>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.url}
              alt={item.alt}
              loading="lazy"
              className="aspect-4/3 w-full object-cover"
            />
          )}
          {item.caption || item.alt ? (
            <figcaption className="border-t border-line px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-ink-3">
              {item.caption || item.alt}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}

export function AudioBlock({ src, title }: { src: string; title: string }) {
  if (!src) {
    return (
      <div className="border border-dashed border-line bg-paper-2/50 p-5">
        <p className="eyebrow-sm text-signal">Audio preview forthcoming</p>
        <p className="mt-2 text-sm text-ink-3">
          The audio for {title} is still in the studio. It will be added here
          when it is ready.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-line bg-paper-2 p-5">
      <p className="eyebrow-sm text-ink-3">Listen</p>
      <audio src={src} controls preload="none" className="mt-3 w-full">
        Your browser does not support audio playback.
      </audio>
    </div>
  );
}
