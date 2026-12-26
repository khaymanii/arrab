import { notFound } from "next/navigation";

import { EntryEditor } from "@/components/admin/EntryEditor";
import { getEditorContext } from "@/lib/content/admin-options";
import { isEntryKind } from "@/lib/content/schema";

const NEW_TITLES = {
  projects: "New project",
  articles: "New journal entry",
  ideas: "New idea",
  collaborations: "New collaboration",
  achievements: "New milestone",
} as const;

export async function generateMetadata({ params }: PageProps<"/admin/[type]/new">) {
  const { type } = await params;
  return { title: isEntryKind(type) ? NEW_TITLES[type] : "New file" };
}

export default async function NewEntryPage({ params }: PageProps<"/admin/[type]/new">) {
  const { type } = await params;
  if (!isEntryKind(type)) notFound();

  const { media, entries } = await getEditorContext();

  return <EntryEditor kind={type} media={media} entries={entries} />;
}
