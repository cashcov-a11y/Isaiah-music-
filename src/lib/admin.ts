import { requestUnlocked, sameSiteWrite } from "./studio-gate";

export async function requireAdmin(request: Request): Promise<true | Response> {
  if (!(await requestUnlocked(request))) {
    return Response.json({ error: "Enter the studio passcode first." }, { status: 401 });
  }
  return true;
}

export async function requireAdminWrite(request: Request): Promise<true | Response> {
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
