import { privateJson } from "@/lib/admin";
import { allowAttempt, passcodeMatches, sameSiteWrite, sessionCookie } from "@/lib/studio-gate";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return privateJson({ error: "That request was refused." }, 403);
  if (!allowAttempt(request)) return privateJson({ error: "Too many tries. Wait and try again." }, 429);
  const body = (await request.json().catch(() => null)) as { passcode?: unknown } | null;
  const passcode = typeof body?.passcode === "string" ? body.passcode.trim() : "";
  if (!passcodeMatches(passcode, "author")) return privateJson({ error: "That author passcode did not match." }, 401);
  const response = privateJson({ ok: true });
  response.headers.append("set-cookie", await sessionCookie(request));
  return response;
}
