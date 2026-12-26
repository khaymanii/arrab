"use client";

import { useState } from "react";

export function ShareRow({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fall through to copy when the share sheet is dismissed or unavailable.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button type="button" onClick={share} className="eyebrow-sm arrow-slide text-ink hover:text-signal">
        {copied ? "Link copied" : "Share this file"}
        <span aria-hidden="true">{copied ? "✓" : "↗"}</span>
      </button>
      <span className="eyebrow-sm text-ink-3">Arrab studio archive</span>
    </div>
  );
}
