import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { apiError, guardAdmin, routeError } from "@/lib/api";
import { PUBLIC_UPLOAD_DIR, addMedia, getMedia } from "@/lib/content/store";

const MAX_BYTES = 16 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export async function GET(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  const media = await getMedia();
  return NextResponse.json({ ok: true, media });
}

export async function POST(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
      return apiError("Choose a file to upload.");
    }

    const mime = file.type || "application/octet-stream";
    const extension = EXTENSIONS[mime];
    if (!extension) {
      return apiError("That file type is not supported. Use PNG, JPEG, WebP, AVIF, GIF, MP3, WAV, OGG, M4A, MP4 or WebM.");
    }

    if (file.size > MAX_BYTES) {
      return apiError("Files must be 16 MB or smaller.");
    }
    if (file.size === 0) {
      return apiError("That file is empty.");
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const filename = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}.${extension}`;
    await fs.mkdir(PUBLIC_UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(PUBLIC_UPLOAD_DIR, filename), bytes);

    const asset = await addMedia({
      id: `med_${randomUUID().replaceAll("-", "").slice(0, 10)}`,
      url: `/uploads/${filename}`,
      name: file.name || filename,
      alt: String(form.get("alt") ?? "").trim(),
      mime,
      size: file.size,
      createdAt: new Date().toISOString(),
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (error) {
    return routeError(error);
  }
}
