import { NextResponse } from "next/server";

import { getMediaFile } from "@/lib/content/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  try {
    const file = await getMediaFile(filename);
    if (!file) {
      return NextResponse.json({ error: "That file was not found." }, { status: 404 });
    }

    return new Response(new Uint8Array(file.bytes), {
      status: 200,
      headers: {
        "Content-Type": file.mime || "application/octet-stream",
        "Content-Length": String(file.bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not load that file." }, { status: 500 });
  }
}
