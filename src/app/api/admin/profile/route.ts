import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { apiError, guardAdmin, routeError } from "@/lib/api";
import { saveProfile } from "@/lib/content/store";

export async function PUT(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;

  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Send the profile as a JSON object.");
    }

    const profile = await saveProfile(body as Record<string, unknown>);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    return routeError(error);
  }
}
