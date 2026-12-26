import { promises as fs } from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { apiError, guardAdmin, routeError } from "@/lib/api";
import { PUBLIC_UPLOAD_DIR, removeMedia } from "@/lib/content/store";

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

    if (asset.url.startsWith("/uploads/")) {
      const target = path.resolve(process.cwd(), "public", asset.url.replace(/^\//, ""));
      if (target.startsWith(PUBLIC_UPLOAD_DIR)) {
        await fs.rm(target, { force: true });
      }
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return routeError(error);
  }
}
