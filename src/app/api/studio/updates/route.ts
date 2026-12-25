import { privateJson, requireAdminWrite } from "@/lib/admin";
import { ensureSeed } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { asBoolean, cleanMultiline, cleanText } from "@/lib/validate";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  await ensureSeed();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = cleanText(body?.title, 140);
  const text = cleanMultiline(body?.body, 4000);
  const trackId = typeof body?.trackId === "string" && body.trackId !== "" ? body.trackId : null;
  if (!title || !text) return privateJson({ error: "Add a title and the update." }, 400);
  if (trackId && !uuid.test(trackId)) return privateJson({ error: "Choose a track from the catalog." }, 400);
  if (trackId) {
    const found = await sql("select id from tracks where id = $1", [trackId]);
    if (found.length === 0) return privateJson({ error: "Choose a track from the catalog." }, 400);
  }
  const id = crypto.randomUUID();
  await sql(
    `insert into updates (id, title, body, track_id, published, is_sample)
     values ($1, $2, $3, $4, $5, false)`,
    [id, title, text, trackId, asBoolean(body?.published, true)],
  );
  return privateJson({ id }, 201);
}
