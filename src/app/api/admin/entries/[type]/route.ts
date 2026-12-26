import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { apiError, guardAdmin, routeError } from "@/lib/api";
import { getAllAdminEntries } from "@/lib/content/queries";
import { isEntryKind } from "@/lib/content/schema";
import { createEntry } from "@/lib/content/store";

export async function GET(request: Request, { params }: { params: Promise<{ type: string }> }) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  const { type } = await params;
  if (!isEntryKind(type)) return apiError("Unknown content type.", 404);

  const entries = await getAllAdminEntries(type);
  return NextResponse.json({ ok: true, entries });
}

export async function POST(request: Request, { params }: { params: Promise<{ type: string }> }) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  const { type } = await params;
  if (!isEntryKind(type)) return apiError("Unknown content type.", 404);

  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Send the entry as a JSON object.");
    }

    const entry = await createEntry(type, body as Record<string, unknown>);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, entry }, { status: 201 });
  } catch (error) {
    return routeError(error);
  }
}
