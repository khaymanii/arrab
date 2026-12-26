import type { Discipline } from "@/lib/content/schema";
import type { ArtKind } from "@/lib/content/schema";

export type Room = {
  key: Discipline;
  index: string;
  label: string;
  href: string;
  tagline: string;
  description: string;
  manifesto: string;
  art: ArtKind;
  tone: string;
  categories: string[];
  latestLabel: string;
};

export const ROOMS: Room[] = [
  {
    key: "technology",
    index: "01",
    label: "Technology",
    href: "/technology",
    tagline: "Tools, systems & experiments",
    description:
      "Software, creative code, artificial intelligence and digital products — built to be used, broken and understood.",
    manifesto:
      "The Technology Room is where Arrab builds for the screen and beyond. Web applications, creative coding, AI experiments, digital products and the occasional piece of hardware. Every build begins with a question, not a framework.",
    art: "technology",
    tone: "tone-tech",
    categories: [
      "Software development",
      "Web applications",
      "Artificial intelligence",
      "Creative coding",
      "Digital products",
      "Hardware & electronics",
      "Interactive experiences",
      "Open source",
      "Research & prototypes",
    ],
    latestLabel: "Latest from the lab",
  },
  {
    key: "fashion",
    index: "02",
    label: "Fashion",
    href: "/fashion",
    tagline: "Garments, objects & visual studies",
    description:
      "Collections, apparel concepts and product experiments — from the first sketch through to the 3D render.",
    manifesto:
      "The Fashion Room holds garment studies, collections and objects. It is a place for silhouette, material and movement — where clothing is treated as a system of ideas rather than a seasonal obligation. Eventually, a digital showroom.",
    art: "fashion",
    tone: "tone-fashion",
    categories: [
      "Collections",
      "Clothing concepts",
      "Apparel design",
      "Footwear concepts",
      "Accessories",
      "3D fashion experiments",
      "Fashion collaborations",
      "Product visualisation",
      "Research & inspiration",
    ],
    latestLabel: "From the atelier",
  },
  {
    key: "music",
    index: "03",
    label: "Music",
    href: "/music",
    tagline: "Sound, composition & audio experiments",
    description:
      "Production, sound design and collaborations between sound and image. A room built for listening.",
    manifesto:
      "The Music Room is a space for production, composition and sound design. It follows the ideas that begin as a texture, a field recording or a single note — and end somewhere between music, installation and noise.",
    art: "music",
    tone: "tone-music",
    categories: [
      "Music production",
      "Original compositions",
      "Sound design",
      "Music experiments",
      "Artist collaborations",
      "Music visuals",
      "Audio experiments",
      "Music technology",
    ],
    latestLabel: "Now playing",
  },
];

export function getRoom(key: Discipline): Room {
  const room = ROOMS.find((item) => item.key === key);
  if (!room) throw new Error(`Unknown discipline: ${key}`);
  return room;
}

export const STATUS_LABELS = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
} as const;

export const STAGE_LABELS = {
  exploring: "Exploring",
  researching: "Researching",
  conceptualising: "Conceptualising",
  prototyping: "Prototyping",
  "in-development": "In development",
  completed: "Completed",
  archived: "Archived",
} as const;

export const NAV_LINKS = [
  { label: "Studio", href: "/" },
  { label: "Technology", href: "/technology" },
  { label: "Fashion", href: "/fashion" },
  { label: "Music", href: "/music" },
  { label: "Journal", href: "/journal" },
  { label: "Archive", href: "/archive" },
  { label: "About", href: "/about" },
];

export const ARCHIVE_LINKS = [
  {
    label: "Ideas & Experiments",
    href: "/ideas",
    description: "Concepts, prototypes and open questions.",
  },
  {
    label: "Collaborations",
    href: "/collaborations",
    description: "People and studios we build with.",
  },
  {
    label: "Achievements",
    href: "/achievements",
    description: "Milestones, launches and recognition.",
  },
];
