import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { apiError, guardAdmin, routeError } from "@/lib/api";
import { isEntryKind } from "@/lib/content/schema";
import { deleteEntry, updateEntry } from "@/lib/content/store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ type: string; id: string }> },
) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  const { type, id } = await params;
  if (!isEntryKind(type)) return apiError("Unknown content type.", 404);

  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Send the entry as a JSON object.");
    }

    const entry = await updateEntry(type, id, body as Record<string, unknown>);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, entry });
  } catch (error) {
    return routeError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ type: string; id: string }> },
) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  const { type, id } = await params;
  if (!isEntryKind(type)) return apiError("Unknown content type.", 404);

  try {
    await deleteEntry(type, id);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return routeError(error);
  }
}
