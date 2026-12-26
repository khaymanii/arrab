"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap py-20 sm:py-28">
      <div className="flex items-baseline justify-between border-b border-line pb-4">
        <p className="eyebrow text-ink-3">Studio interruption</p>
        <p className="eyebrow-sm text-ink-3">Error</p>
      </div>
      <h1 className="display mt-10 text-[clamp(3.4rem,10vw,8rem)] leading-[0.85]">
        The lights went
        <br />
        <span className="italic text-signal">out.</span>
      </h1>
      <p className="mt-8 max-w-lg text-[0.95rem] leading-relaxed text-ink-2">
        Something interrupted the page. Try again — if the problem continues, the studio can be reached directly.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn">
          Try again
        </button>
        <Link href="/" className="btn btn-ghost">
          Back to the studio
        </Link>
      </div>
    </div>
  );
}
