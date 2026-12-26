import { NextResponse } from "next/server";
import { z } from "zod";

import { apiError, assertSameOrigin, clientKey, routeError } from "@/lib/api";
import {
  SESSION_COOKIE,
  authConfiguration,
  checkLoginRateLimit,
  clearLoginAttempts,
  createSessionToken,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Enter the studio password."),
  next: z.string().optional(),
});

function safeNext(value: string | undefined): string {
  if (!value) return "/admin";
  if (!value.startsWith("/") || value.startsWith("//")) return "/admin";
  if (value.startsWith("/admin/login")) return "/admin";
  return value;
}

export async function POST(request: Request) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;

  const { configured } = authConfiguration();
  if (!configured) {
    return apiError(
      "Admin access is not configured on this deployment. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET.",
      503,
    );
  }

  const key = clientKey(request);
  const limit = checkLoginRateLimit(key);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many attempts. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes.`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const { password, next } = loginSchema.parse(body);

    if (!verifyPassword(password)) {
      return apiError("That password is not correct.", 401);
    }

    const token = createSessionToken();
    if (!token) return apiError("Admin access is not configured on this deployment.", 503);

    clearLoginAttempts(key);

    const response = NextResponse.json({ ok: true, next: safeNext(next) });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  } catch (error) {
    return routeError(error);
  }
}
