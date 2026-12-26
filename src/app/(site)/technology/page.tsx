import type { Metadata } from "next";

import { RoomPage } from "@/components/pages/RoomPage";
import { getRoom } from "@/lib/rooms";

const room = getRoom("technology");

export const metadata: Metadata = {
  title: "Technology Room",
  description: room.description,
  alternates: { canonical: "/technology" },
  openGraph: {
    title: "Technology Room — Arrab",
    description: room.description,
    url: "/technology",
    images: [{ url: "/api/og?title=Technology&label=Tools%2C%20systems%20%26%20experiments&kind=technology", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return <RoomPage discipline="technology" />;
}
