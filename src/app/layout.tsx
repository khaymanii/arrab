import type { Metadata, Viewport } from "next";
import { Fraunces, Space_Grotesk, Space_Mono } from "next/font/google";

import { StoreProvider } from "@/components/theme/StoreProvider";
import { getProfile } from "@/lib/content/store";
import { absoluteUrl } from "@/lib/utils";
import "./globals.css";

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const serif = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const themeScript = `(function(){try{var k="arrab-theme",s=localStorage.getItem(k),d=s==="dark"||(!s&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?"#0a0a0a":"#ffffff");}catch(e){}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const title = profile.seoTitle || `${profile.name} — ${profile.tagline}`;
  const description = profile.seoDescription || profile.positioning;
  const ogImage = `/api/og?title=${encodeURIComponent(profile.name)}&label=${encodeURIComponent(profile.tagline)}&kind=studio`;

  return {
    metadataBase: new URL(absoluteUrl("/")),
    title: {
      default: title,
      template: `%s — ${profile.name}`,
    },
    description,
    applicationName: profile.name,
    authors: [{ name: `${profile.name} Studio` }],
    creator: `${profile.name} Studio`,
    keywords: [
      "arrab",
      "creative technology studio",
      "creative studio",
      "technology",
      "fashion",
      "music",
      "digital art",
      "design",
      "archive",
    ],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: profile.name,
      locale: "en_GB",
      title,
      description,
      url: "/",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${profile.name} — ${profile.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
      shortcut: "/icon.svg",
    },
    manifest: "/manifest.webmanifest",
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-paper text-ink">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
