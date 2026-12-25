import { headers } from "next/headers";
import { connection } from "next/server";
import {
  getIdentity,
  requireIdentity,
  requireTeamRole,
  type VerifiedIdentity,
} from "../../cursor/identity";

export type AdminAccess =
  | { ok: true; name: string; simulated: boolean; preview: boolean }
  | { ok: false; reason: "signed-out" | "not-admin" };

function isAdmin(identity: VerifiedIdentity): boolean {
  if (identity.kind !== "person") return false;
  if (identity.appVisibility === "team") return identity.teamRole === "admin";
  return identity.appVisibility === "private";
}

export async function readAdminAccess(): Promise<AdminAccess> {
  await connection();
  const identity = await getIdentity(await headers());
  if (!identity.verified) return { ok: false, reason: "signed-out" };
  if (!isAdmin(identity)) return { ok: false, reason: "not-admin" };
  return {
    ok: true,
    name: identity.name || "Admin",
    simulated: identity.simulated,
    preview: identity.stage === "preview",
  };
}

export async function requireAdmin(request: Request): Promise<VerifiedIdentity | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind !== "person") {
    return Response.json({ error: "Only the site admin can change this." }, { status: 403 });
  }
  if (identity.appVisibility === "team") {
    const admin = requireTeamRole(identity, ["admin"]);
    if (admin instanceof Response) return admin;
  } else if (identity.appVisibility !== "private") {
    return Response.json({ error: "Only the site admin can change this." }, { status: 403 });
  }
  return identity;
}

export async function requireAdminWrite(request: Request): Promise<VerifiedIdentity | Response> {
  const identity = await requireAdmin(request);
  if (identity instanceof Response) return identity;
  if (identity.stage === "preview") {
    return Response.json(
      { error: "This preview cannot change the live catalog. Open the published site to post." },
      { status: 403 },
    );
  }
  return identity;
}

export function privateJson(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}
