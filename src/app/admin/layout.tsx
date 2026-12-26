import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Studio desk",
    template: "%s · Arrab desk",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
