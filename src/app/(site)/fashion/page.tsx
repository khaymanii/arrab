import type { Metadata } from "next";

import { RoomPage } from "@/components/pages/RoomPage";
import { getRoom } from "@/lib/rooms";

const room = getRoom("fashion");

export const metadata: Metadata = {
  title: "Fashion Room",
  description: room.description,
  alternates: { canonical: "/fashion" },
  openGraph: {
    title: "Fashion Room — Arrab",
    description: room.description,
    url: "/fashion",
    images: [{ url: "/api/og?title=Fashion&label=Garments%2C%20objects%20%26%20visual%20studies&kind=fashion", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return <RoomPage discipline="fashion" />;
}
