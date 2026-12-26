import { getProfile } from "@/lib/content/store";
import { Footer } from "@/components/studio/Footer";
import { Header } from "@/components/studio/Header";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const profile = await getProfile();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[100] bg-ink px-4 py-3 text-xs uppercase tracking-widest text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header profile={profile} />
      <main id="main-content" className="page-enter min-h-[60vh]">
        {children}
      </main>
      <Footer profile={profile} />
    </>
  );
}
