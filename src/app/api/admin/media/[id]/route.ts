import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { apiError, guardAdmin, routeError } from "@/lib/api";
import { removeMedia } from "@/lib/content/store";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  const { id } = await params;

  try {
    const asset = await removeMedia(id);
    if (!asset) return apiError("That file is no longer in the library.", 404);

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return routeError(error);
  }
}
