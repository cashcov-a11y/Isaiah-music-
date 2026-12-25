import { requestUnlocked, sameSiteWrite } from "./studio-gate";

export function requireAdmin(request: Request): true | Response {
  if (!requestUnlocked(request)) {
    return Response.json({ error: "Enter the studio passcode first." }, { status: 401 });
  }
  return true;
}

export function requireAdminWrite(request: Request): true | Response {
  if (!sameSiteWrite(request)) {
    return Response.json({ error: "That request was refused." }, { status: 403 });
  }
  return requireAdmin(request);
}

export function privateJson(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}
