import type { Metadata } from "next";

import { RoomPage } from "@/components/pages/RoomPage";
import { getRoom } from "@/lib/rooms";

const room = getRoom("music");

export const metadata: Metadata = {
  title: "Music Room",
  description: room.description,
  alternates: { canonical: "/music" },
  openGraph: {
    title: "Music Room — Arrab",
    description: room.description,
    url: "/music",
    images: [{ url: "/api/og?title=Music&label=Sound%2C%20composition%20%26%20audio%20experiments&kind=music", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return <RoomPage discipline="music" />;
}
