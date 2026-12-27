import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/LoginForm";
import { Notice } from "@/components/admin/fields";
import { authConfiguration, getAdminSession } from "@/lib/auth";

export const metadata = { title: "Sign in" };

function safeNext(value: string | string[] | undefined): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate) return "/admin";
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return "/admin";
  if (candidate.startsWith("/admin/login")) return "/admin";
  return candidate;
}

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const destination = safeNext(next);

  if (await getAdminSession()) redirect(destination);

  const { configured, isProduction } = authConfiguration();
  const usingDevFallback = !isProduction && !process.env.ADMIN_PASSWORD;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-paper lg:flex xl:p-14">
        <div className="absolute inset-0 opacity-[0.16]" aria-hidden="true">
          <svg viewBox="0 0 800 1000" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <circle cx="420" cy="380" r="240" fill="none" stroke="#ffd60a" strokeWidth="1" />
            <circle cx="420" cy="380" r="360" fill="none" stroke="#ffd60a" strokeWidth="0.7" strokeDasharray="2 10" />
            <circle cx="420" cy="380" r="120" fill="none" stroke="#ffffff" strokeWidth="0.7" />
            <line x1="0" y1="380" x2="800" y2="380" stroke="#ffffff" strokeWidth="0.6" />
            <line x1="420" y1="0" x2="420" y2="1000" stroke="#ffffff" strokeWidth="0.6" />
          </svg>
        </div>

        <Link href="/" className="relative flex items-baseline gap-3">
          <span className="font-serif text-3xl leading-none tracking-[-0.03em]">Arrab</span>
          <span className="font-mono text-[0.55rem] uppercase tracking-[0.24em] text-paper/45">Studio desk</span>
        </Link>

        <div className="relative max-w-md">
          <p className="eyebrow text-signal">Private area</p>
          <h1 className="display mt-4 text-[clamp(3.2rem,6vw,5.6rem)]">
            Make the
            <br />
            <em className="display-italic text-signal">studio</em> yours.
          </h1>
          <p className="mt-6 max-w-sm text-[0.9rem] leading-relaxed text-paper/60">
            Every project, journal entry, idea, collaboration and milestone on the public site begins here.
          </p>
        </div>

        <p className="relative font-mono text-[0.55rem] uppercase tracking-[0.16em] text-paper/35">
          Arrab — three rooms, one desk
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-10 inline-flex items-baseline gap-2 lg:hidden">
            <span className="font-serif text-2xl leading-none">Arrab</span>
            <span className="font-mono text-[0.5rem] uppercase tracking-[0.2em] text-ink-3">Studio desk</span>
          </Link>

          <p className="eyebrow text-ink-3">Arrab / Admin</p>
          <h2 className="display mt-3 text-[clamp(2.6rem,5vw,3.4rem)]">Sign in</h2>
          <p className="mt-3 text-[0.85rem] leading-relaxed text-ink-3">
            Enter the studio password to manage the site&apos;s content.
          </p>

          {!configured ? (
            <div className="mt-8">
              <Notice tone="warning">
                Admin access is not configured. Set <code className="font-mono text-[0.75rem]">ADMIN_PASSWORD</code> and{" "}
                <code className="font-mono text-[0.75rem]">ADMIN_SESSION_SECRET</code> in the environment, then restart the
                server.
              </Notice>
            </div>
          ) : (
            <LoginForm next={destination} />
          )}

          {usingDevFallback ? (
            <p className="mt-4 font-mono text-[0.6rem] leading-relaxed text-ink-3">
              Local development fallback password: <span className="text-ink">arrab-studio</span>
            </p>
          ) : null}

          <div className="mt-10 border-t border-line pt-4">
            <Link href="/" className="eyebrow-sm link-line text-ink-3 hover:text-ink">
              ← Back to the public site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
