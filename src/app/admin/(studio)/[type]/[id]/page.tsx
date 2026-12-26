import { notFound } from "next/navigation";

import { EntryEditor } from "@/components/admin/EntryEditor";
import { getEditorContext } from "@/lib/content/admin-options";
import { getEntryById } from "@/lib/content/queries";
import { isEntryKind } from "@/lib/content/schema";

export async function generateMetadata({ params }: PageProps<"/admin/[type]/[id]">) {
  const { type, id } = await params;
  if (!isEntryKind(type)) return { title: "Edit file" };
  const entry = await getEntryById(type, id);
  return { title: entry?.title ?? "Edit file" };
}

export default async function EditEntryPage({ params }: PageProps<"/admin/[type]/[id]">) {
  const { type, id } = await params;
  if (!isEntryKind(type)) notFound();

  const [entry, context] = await Promise.all([getEntryById(type, id), getEditorContext()]);
  if (!entry) notFound();

  return <EntryEditor kind={type} entry={entry} media={context.media} entries={context.entries} />;
}
