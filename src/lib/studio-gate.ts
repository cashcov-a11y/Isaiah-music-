import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { STUDIO_COOKIE_SECRET, STUDIO_PASSCODE } from "../../studio-secret";

export const STUDIO_COOKIE = "studio_session";

const attempts = globalThis as unknown as { studioAttempts?: Map<string, { count: number; resetAt: number }> };

function sessionToken(): string {
  return createHmac("sha256", STUDIO_COOKIE_SECRET).update("studio-open").digest("hex");
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function passcodeMatches(value: string): boolean {
  return safeEqual(value, STUDIO_PASSCODE);
}

export function cookieIsValid(value: string | undefined): boolean {
  return typeof value === "string" && safeEqual(value, sessionToken());
}

export function readCookie(request: Request): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === STUDIO_COOKIE) return rest.join("=");
  }
  return undefined;
}

export async function studioUnlocked(): Promise<boolean> {
  const jar = await cookies();
  return cookieIsValid(jar.get(STUDIO_COOKIE)?.value);
}

export function requestUnlocked(request: Request): boolean {
  return cookieIsValid(readCookie(request));
}

export function sameSiteWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return origin !== null && origin !== "null" && origin !== "";
}

export function sessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${STUDIO_COOKIE}=${sessionToken()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure}`;
}

export function clearCookie(request: Request): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${STUDIO_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function allowAttempt(request: Request): boolean {
  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  attempts.studioAttempts ??= new Map();
  const current = attempts.studioAttempts.get(key);
  if (!current || current.resetAt < now) {
    attempts.studioAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (current.count >= 8) return false;
  current.count += 1;
  return true;
}
