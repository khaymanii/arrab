import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "arrab_admin";
const SESSION_MAX_AGE = 60 * 60 * 8; // eight hours
const DEV_PASSWORD = "arrab-studio";
const DEV_SECRET = "arrab-development-session-secret";

let warnedAboutFallback = false;

export function authConfiguration() {
  // The fallback exists only for local `next dev`. Any built or hosted
  // deployment (including Vercel previews/production) must use real env vars.
  const isDevelopment =
    process.env.NODE_ENV === "development" &&
    !process.env.VERCEL &&
    !process.env.VERCEL_ENV;

  const password =
    process.env.ADMIN_PASSWORD || (isDevelopment ? DEV_PASSWORD : "");
  const secret =
    process.env.ADMIN_SESSION_SECRET || (isDevelopment ? DEV_SECRET : "");

  if (isDevelopment && !process.env.ADMIN_PASSWORD && !warnedAboutFallback) {
    warnedAboutFallback = true;
    console.warn(
      "\n[arrab] ADMIN_PASSWORD is not set. Using the local development password. " +
        "Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET before deploying.\n",
    );
  }

  return {
    configured: Boolean(password && secret),
    password,
    secret,
  };
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyPassword(input: string): boolean {
  const { password } = authConfiguration();
  if (!password) return false;
  const provided = digest(input);
  const expected = digest(password);
  return timingSafeEqual(provided, expected);
}

function signature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(): string | null {
  const { secret, configured } = authConfiguration();
  if (!configured) return null;
  const expires = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = `v1.${expires}`;
  return `${payload}.${signature(payload, secret)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const { secret, configured } = authConfiguration();
  if (!configured) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;

  const provided = Buffer.from(parts[2]);
  const expected = Buffer.from(signature(payload, secret));
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function getAdminSession(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function requireAdmin(nextPath = "/admin"): Promise<void> {
  const authenticated = await getAdminSession();
  if (!authenticated) {
    redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

/* -------------------------------------------------------------------------- */
/*  Basic in-memory rate limiting for the login endpoint                       */
/* -------------------------------------------------------------------------- */

const attempts = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);

  if (recent.length >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
    attempts.set(key, recent);
    return { allowed: false, retryAfter };
  }

  recent.push(now);
  attempts.set(key, recent);

  if (attempts.size > 500) {
    for (const [entryKey, times] of attempts) {
      if (times.every((time) => now - time >= WINDOW_MS)) attempts.delete(entryKey);
    }
  }

  return { allowed: true, retryAfter: 0 };
}

export function clearLoginAttempts(key: string): void {
  attempts.delete(key);
}
