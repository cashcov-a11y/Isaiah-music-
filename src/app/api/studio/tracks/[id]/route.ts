import { privateJson, requireAdminWrite } from "@/lib/admin";
import { sql } from "@/lib/db";
import { readUpload } from "@/lib/http";
import { clearOtherFeatured } from "@/lib/studio-write";
import { asBoolean, cleanMultiline, cleanText, optionalDate } from "@/lib/validate";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, context: RouteContext<"/api/studio/tracks/[id]">) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!uuid.test(id)) return privateJson({ error: "Track not found." }, 404);

  const form = await request.formData();
  const title = cleanText(form.get("title"), 120);
  const description = cleanMultiline(String(form.get("description") ?? ""), 2000) ?? "";
  const releaseDate = optionalDate(form.get("releaseDate"));
  if (!title) return privateJson({ error: "Add a track title." }, 400);
  if (releaseDate === undefined) return privateJson({ error: "Use a real release date." }, 400);

  const audio = await readUpload(form.get("audio"), "audio");
  if (audio && "error" in audio) return privateJson({ error: audio.error }, 400);
  const cover = await readUpload(form.get("cover"), "cover");
  if (cover && "error" in cover) return privateJson({ error: cover.error }, 400);

  const featured = asBoolean(form.get("featured"), false);
  const published = asBoolean(form.get("published"), true);
  const updated = await sql<{ id: string }>(
    `update tracks set
      title = $2,
      description = $3,
      release_date = $4,
      featured = $5,
      published = $6,
      is_sample = false,
      updated_at = now()
     where id = $1
     returning id`,
    [id, title, description, releaseDate, featured, published],
  );
  if (updated.length === 0) return privateJson({ error: "Track not found." }, 404);

  if (audio && !("error" in audio)) {
    await sql(
      `update tracks set audio_mime = $2, audio_name = $3, audio_bytes = $4, duration_seconds = $5, updated_at = now()
       where id = $1`,
      [id, audio.mime, audio.name, audio.bytes, audio.durationSeconds],
    );
  }
  if (cover && !("error" in cover)) {
    await sql("update tracks set cover_mime = $2, cover_bytes = $3, updated_at = now() where id = $1", [
      id,
      cover.mime,
      cover.bytes,
    ]);
  }
  if (featured) await clearOtherFeatured(id);
  return privateJson({ id });
}

export async function DELETE(request: Request, context: RouteContext<"/api/studio/tracks/[id]">) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!uuid.test(id)) return privateJson({ error: "Track not found." }, 404);
  const deleted = await sql<{ id: string }>("delete from tracks where id = $1 returning id", [id]);
  if (deleted.length === 0) return privateJson({ error: "Track not found." }, 404);
  return privateJson({ id });
}
