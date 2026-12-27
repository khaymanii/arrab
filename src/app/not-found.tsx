import Link from "next/link";

import { Footer } from "@/components/studio/Footer";
import { Header } from "@/components/studio/Header";
import { getProfile } from "@/lib/content/store";

export default async function NotFound() {
  const profile = await getProfile();

  return (
    <div className="pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
      <Header />
      <main id="main-content" className="page-enter">
        <div className="wrap py-20 sm:py-28">
          <div className="flex items-baseline justify-between border-b border-line pb-4">
            <p className="eyebrow text-ink-3">File not found</p>
            <p className="eyebrow-sm text-ink-3">404</p>
          </div>
          <h1 className="display mt-10 text-[clamp(4rem,14vw,12rem)] leading-[0.82]">
            This room is
            <br />
            <span className="italic text-signal">empty.</span>
          </h1>
          <div className="mt-10 grid gap-8 border-t border-ink pt-6 sm:grid-cols-2 lg:grid-cols-12">
            <p className="max-w-md text-[0.95rem] leading-relaxed text-ink-2 sm:col-span-1 lg:col-span-5">
              The file you were looking for has moved, been archived, or never existed. The studio is still open.
            </p>
            <div className="flex flex-wrap items-start gap-3 lg:col-span-5 lg:col-start-8">
              <Link href="/" className="btn">
                Back to the studio
              </Link>
              <Link href="/archive" className="btn btn-ghost">
                Open the archive
              </Link>
            </div>
          </div>
          <div className="mt-16 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
            {[
              ["Technology", "/technology"],
              ["Fashion", "/fashion"],
              ["Music", "/music"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="display text-4xl transition-colors hover:text-signal">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer profile={profile} />
    </div>
  );
}
