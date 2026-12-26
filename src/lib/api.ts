import "server-only";

import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { getAdminSession } from "./auth";
import { ContentConflictError, ContentNotFoundError } from "./content/store";

export function apiError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

/**
 * Browsers send `Origin` on cross-site form posts and fetches. Admin routes are
 * cookie-authenticated, so we require same-origin when the header is present.
 */
export function assertSameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;

  try {
    if (new URL(origin).host !== new URL(request.url).host) {
      return apiError("Cross-origin requests are not allowed.", 403);
    }
  } catch {
    return apiError("Invalid request origin.", 403);
  }

  return null;
}

export async function guardAdmin(request: Request): Promise<NextResponse | null> {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  if (!(await getAdminSession())) {
    return apiError("Your session has expired. Sign in again.", 401);
  }
  return null;
}

export function routeError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    const issues = error.issues.map((issue) => ({
      field: issue.path.join(".") || "form",
      message: issue.message,
    }));
    return NextResponse.json(
      {
        ok: false,
        error: issues[0]?.message ?? "Please check the form and try again.",
        issues,
      },
      { status: 422 },
    );
  }

  if (error instanceof ContentConflictError) return apiError(error.message, 409);
  if (error instanceof ContentNotFoundError) return apiError(error.message, 404);

  console.error("[arrab] admin API error", error);
  return apiError("Something went wrong on the server. Please try again.", 500);
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "local";
}
