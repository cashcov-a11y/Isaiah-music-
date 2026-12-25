import { privateJson, requireAdminWrite } from "@/lib/admin";
import { sql } from "@/lib/db";
import { asBoolean, cleanMultiline, cleanText } from "@/lib/validate";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, context: RouteContext<"/api/studio/updates/[id]">) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!uuid.test(id)) return privateJson({ error: "Update not found." }, 404);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = cleanText(body?.title, 140);
  const text = cleanMultiline(body?.body, 4000);
  const trackId = typeof body?.trackId === "string" && body.trackId !== "" ? body.trackId : null;
  if (!title || !text) return privateJson({ error: "Add a title and the update." }, 400);
  if (trackId && !uuid.test(trackId)) return privateJson({ error: "Choose a track from the catalog." }, 400);
  const updated = await sql<{ id: string }>(
    `update updates set title = $2, body = $3, track_id = $4, published = $5, is_sample = false, updated_at = now()
     where id = $1 returning id`,
    [id, title, text, trackId, asBoolean(body?.published, true)],
  );
  if (updated.length === 0) return privateJson({ error: "Update not found." }, 404);
  return privateJson({ id });
}

export async function DELETE(request: Request, context: RouteContext<"/api/studio/updates/[id]">) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!uuid.test(id)) return privateJson({ error: "Update not found." }, 404);
  const deleted = await sql<{ id: string }>("delete from updates where id = $1 returning id", [id]);
  if (deleted.length === 0) return privateJson({ error: "Update not found." }, 404);
  return privateJson({ id });
}
