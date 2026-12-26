"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Notice, dangerButton } from "./fields";

export function RemoveSamples({ count }: { count: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removed, setRemoved] = useState<Record<string, number> | null>(null);

  async function remove() {
    if (
      !window.confirm(
        `Remove ${count} sample file${count === 1 ? "" : "s"}? Anything you have edited but not unticked as sample will also be deleted. This cannot be undone.`,
      )
    ) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/samples", { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        removed?: Record<string, number>;
      };
      if (!response.ok) {
        setError(data.error ?? "Could not remove sample content.");
        setPending(false);
        return;
      }
      setRemoved(data.removed ?? {});
      setPending(false);
      router.refresh();
    } catch {
      setError("The request did not reach the server. Try again.");
      setPending(false);
    }
  }

  if (removed) {
    const total = Object.values(removed).reduce((sum, value) => sum + value, 0);
    return (
      <Notice tone="success">
        Removed {total} sample file{total === 1 ? "" : "s"}. The site now shows only your own content.
      </Notice>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-[0.78rem] leading-relaxed text-ink-3">
        This deletes every entry still marked as sample content and clears the sample flag on the studio profile. Publish your
        own work first — the rooms and journal will be empty afterwards.
      </p>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <button type="button" onClick={remove} disabled={pending} className={`${dangerButton} w-full disabled:opacity-50`}>
        {pending ? "Removing…" : `Remove ${count} sample file${count === 1 ? "" : "s"}`}
      </button>
    </div>
  );
}
