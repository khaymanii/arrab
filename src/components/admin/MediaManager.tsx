"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import type { MediaAsset } from "@/lib/content/schema";

import { Notice, dangerButton, inputClass, labelClass, smallButton } from "./fields";

function formatSize(bytes: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaManager({ initial }: { initial: MediaAsset[] }) {
  const [assets, setAssets] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const altRef = useRef<HTMLInputElement>(null);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }

    setPending(true);
    setError(null);

    const body = new FormData();
    body.append("file", file);
    body.append("alt", altRef.current?.value ?? "");

    try {
      const response = await fetch("/api/admin/media", { method: "POST", body });
      const data = (await response.json().catch(() => ({}))) as { error?: string; asset?: MediaAsset };
      if (!response.ok || !data.asset) {
        setError(data.error ?? "Upload failed.");
        setPending(false);
        return;
      }
      setAssets((current) => [data.asset as MediaAsset, ...current]);
      event.currentTarget.reset();
      setPending(false);
    } catch {
      setError("The upload did not reach the server. Try again.");
      setPending(false);
    }
  }

  async function remove(asset: MediaAsset) {
    if (!window.confirm(`Delete “${asset.name || asset.url}”? If it is used on the site, that image or file will break.`)) {
      return;
    }

    setError(null);
    try {
      const response = await fetch(`/api/admin/media/${asset.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Could not delete that file.");
        return;
      }
      setAssets((current) => current.filter((item) => item.id !== asset.id));
    } catch {
      setError("The delete did not reach the server. Try again.");
    }
  }

  async function copy(asset: MediaAsset) {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopied(asset.id);
      window.setTimeout(() => setCopied((current) => (current === asset.id ? null : current)), 1800);
    } catch {
      setError("Could not copy to the clipboard. Select the URL manually.");
    }
  }

  return (
    <div>
      <form onSubmit={upload} className="grid gap-4 border border-line bg-paper-2/30 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <label className="block">
          <span className={labelClass}>File</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif,audio/mpeg,audio/wav,audio/ogg,audio/mp4,video/mp4,video/webm"
            className="mt-1.5 block w-full border border-line bg-paper px-3 py-1.5 text-[0.75rem] file:mr-3 file:border-0 file:bg-ink file:px-2.5 file:py-1 file:font-mono file:text-[0.55rem] file:uppercase file:tracking-[0.1em] file:text-paper"
          />
        </label>
        <label className="block">
          <span className={labelClass}>Alt text / description</span>
          <input ref={altRef} className={`${inputClass} mt-1.5`} placeholder="What does this show?" />
        </label>
        <button type="submit" disabled={pending} className="btn h-[2.4rem] disabled:cursor-wait disabled:opacity-60">
          {pending ? "Uploading…" : "Upload"}
        </button>
      </form>

      <p className="mt-2 font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ink-3">
        PNG, JPEG, WebP, AVIF, GIF, MP3, WAV, OGG, M4A, MP4, WebM · up to 16 MB
      </p>

      {error ? (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      ) : null}

      {assets.length === 0 ? (
        <div className="mt-8 border border-dashed border-line px-6 py-14 text-center">
          <p className="font-serif text-2xl">The library is empty</p>
          <p className="mt-2 text-[0.82rem] text-ink-3">Upload artwork, collection photographs, audio or video to use across the site.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {assets.map((asset) => {
            const isImage = asset.mime.startsWith("image/");
            return (
              <li key={asset.id} className="border border-line bg-paper-2/20">
                <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-paper-3">
                  {isImage ? (
                    <Image src={asset.url} alt={asset.alt} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-3">
                      <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em]">
                        {asset.mime.startsWith("audio/") ? "Audio" : "Video"}
                      </span>
                      <span className="font-serif text-4xl">{asset.mime.startsWith("audio/") ? "♪" : "▶"}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-3 p-3.5">
                  <div>
                    <p className="truncate text-[0.82rem] font-medium" title={asset.name}>
                      {asset.name || asset.url}
                    </p>
                    <p className="mt-1 truncate font-mono text-[0.58rem] text-ink-3" title={asset.url}>
                      {asset.url}
                    </p>
                    <p className="mt-1 font-mono text-[0.55rem] uppercase tracking-[0.08em] text-ink-3">
                      {formatSize(asset.size)} · {asset.mime.replace("/", " ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={smallButton} onClick={() => copy(asset)}>
                      {copied === asset.id ? "Copied" : "Copy URL"}
                    </button>
                    <a href={asset.url} target="_blank" rel="noreferrer" className={smallButton}>
                      Open ↗
                    </a>
                    <button type="button" className={dangerButton} onClick={() => remove(asset)}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
