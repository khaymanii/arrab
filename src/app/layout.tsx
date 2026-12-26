import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";

import { getProfile } from "@/lib/content/store";
import { absoluteUrl } from "@/lib/utils";
import "./globals.css";

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
      "Arrab",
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
  themeColor: "#f1eee6",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-paper text-ink">{children}</body>
    </html>
  );
}
