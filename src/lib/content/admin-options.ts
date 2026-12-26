import "server-only";

import { getAllAdminEntries } from "./queries";
import type { EntryKind } from "./schema";
import { getMedia } from "./store";

const KINDS: EntryKind[] = ["projects", "articles", "ideas", "collaborations", "achievements"];

export async function getEditorContext() {
  const [media, ...groups] = await Promise.all([
    getMedia(),
    ...KINDS.map((kind) => getAllAdminEntries(kind)),
  ]);

  return {
    media,
    entries: groups.flatMap((group, index) =>
      group.map((entry) => ({
        id: entry.id,
        kind: KINDS[index],
        title: entry.title,
        status: entry.status,
      })),
    ),
  };
}
