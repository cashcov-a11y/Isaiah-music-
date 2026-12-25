import { privateJson, requireAdminWrite } from "@/lib/admin";
import { ensureSeed } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { readUpload } from "@/lib/http";
import { clearOtherFeatured } from "@/lib/studio-write";
import { asBoolean, cleanMultiline, cleanText, optionalDate } from "@/lib/validate";

export async function POST(request: Request) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  await ensureSeed();

  const form = await request.formData();
  const title = cleanText(form.get("title"), 120);
  const description = cleanMultiline(String(form.get("description") ?? ""), 2000) ?? "";
  const releaseDate = optionalDate(form.get("releaseDate"));
  if (!title) return privateJson({ error: "Add a track title." }, 400);
  if (releaseDate === undefined) return privateJson({ error: "Use a real release date." }, 400);

  const audio = await readUpload(form.get("audio"), "audio");
  if (!audio || "error" in audio) {
    return privateJson({ error: audio && "error" in audio ? audio.error : "Choose an audio file." }, 400);
  }
  const cover = await readUpload(form.get("cover"), "cover");
  if (cover && "error" in cover) return privateJson({ error: cover.error }, 400);

  const id = crypto.randomUUID();
  const featured = asBoolean(form.get("featured"), false);
  const published = asBoolean(form.get("published"), true);
  await sql(
    `insert into tracks (
      id, title, description, release_date, featured, published, is_sample, duration_seconds,
      audio_mime, audio_name, audio_bytes, cover_mime, cover_bytes
    ) values ($1, $2, $3, $4, $5, $6, false, $7, $8, $9, $10, $11, $12)`,
    [
      id,
      title,
      description,
      releaseDate,
      featured,
      published,
      audio.durationSeconds,
      audio.mime,
      audio.name,
      audio.bytes,
      cover && !("error" in cover) ? cover.mime : null,
      cover && !("error" in cover) ? cover.bytes : null,
    ],
  );
  if (featured) await clearOtherFeatured(id);
  return privateJson({ id }, 201);
}
