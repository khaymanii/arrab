import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { guardAdmin, routeError } from "@/lib/api";
import { removeSampleContent } from "@/lib/content/store";

export async function POST(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  try {
    const removed = await removeSampleContent();
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, removed });
  } catch (error) {
    return routeError(error);
  }
}
