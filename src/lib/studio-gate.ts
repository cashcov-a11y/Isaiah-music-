import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";

export const STUDIO_COOKIE = "studio_session";

const attempts = globalThis as unknown as { studioAttempts?: Map<string, { count: number; resetAt: number }> };
const secretCache = globalThis as unknown as { studioCookieSecret?: Promise<string> };

async function cookieSecret(): Promise<string> {
  secretCache.studioCookieSecret ??= loadCookieSecret().catch((error: unknown) => {
    secretCache.studioCookieSecret = undefined;
    throw error;
  });
  return secretCache.studioCookieSecret;
}

async function loadCookieSecret(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from studio_secrets where name = $1", ["cookie"]);
  if (existing[0]?.value) return existing[0].value;
  const created = randomBytes(32).toString("hex");
  await sql(
    "insert into studio_secrets (name, value) values ($1, $2) on conflict (name) do nothing",
    ["cookie", created],
  );
  const stored = await sql<{ value: string }>("select value from studio_secrets where name = $1", ["cookie"]);
  if (!stored[0]?.value) throw new Error("Studio session secret was not stored");
  return stored[0].value;
}

async function sessionToken(): Promise<string> {
  return createHmac("sha256", await cookieSecret()).update("studio-open").digest("hex");
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function expectedPasscode(kind: "admin" | "author"): string {
  const fromEnv = (kind === "admin" ? process.env.ADMIN_PASSWORD : process.env.AUTHOR_PASSCODE)?.trim() ?? "";
  if (fromEnv !== "") return fromEnv;
  // Published hosts set CURSOR_APP_ID. These fallbacks are only for local runs, where the secrets are unset.
  if ((process.env.CURSOR_APP_ID?.trim() ?? "") === "") return kind === "admin" ? "local-studio" : "local-author";
  return "";
}

export function passcodeMatches(value: string, kind: "admin" | "author" = "admin"): boolean {
  const expected = expectedPasscode(kind);
  if (expected === "") return false;
  return safeEqual(value, expected);
}

export async function cookieIsValid(value: string | undefined): Promise<boolean> {
  return typeof value === "string" && safeEqual(value, await sessionToken());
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

export async function requestUnlocked(request: Request): Promise<boolean> {
  return cookieIsValid(readCookie(request));
}

export function sameSiteWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return origin !== null && origin !== "null" && origin !== "";
}

export async function sessionCookie(request: Request): Promise<string> {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${STUDIO_COOKIE}=${await sessionToken()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure}`;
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
