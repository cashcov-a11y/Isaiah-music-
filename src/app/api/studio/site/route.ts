import { privateJson, requireAdminWrite } from "@/lib/admin";
import { ensureSeed } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { cleanMultiline, cleanText, optionalEmail, optionalHttpsUrl, optionalText } from "@/lib/validate";

export async function PATCH(request: Request) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  await ensureSeed();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const artistName = cleanText(body?.artistName, 80);
  const tagline = cleanText(body?.tagline, 180);
  const about = cleanMultiline(body?.about, 4000);
  const hometown = optionalText(body?.hometown, 80);
  const contactEmail = optionalEmail(body?.contactEmail);
  const instagramUrl = optionalHttpsUrl(body?.instagramUrl);
  const spotifyUrl = optionalHttpsUrl(body?.spotifyUrl);
  const youtubeUrl = optionalHttpsUrl(body?.youtubeUrl);
  if (!artistName || !tagline || !about) return privateJson({ error: "Name, tagline, and about text are required." }, 400);
  if (hometown === null || contactEmail === null) return privateJson({ error: "Check the hometown and email." }, 400);
  if (instagramUrl === null || spotifyUrl === null || youtubeUrl === null) {
    return privateJson({ error: "Links must start with https://." }, 400);
  }
  await sql(
    `update site_profile set
      artist_name = $1, tagline = $2, about = $3, hometown = $4, contact_email = $5,
      instagram_url = $6, spotify_url = $7, youtube_url = $8, updated_at = now()
     where id = 1`,
    [artistName, tagline, about, hometown, contactEmail, instagramUrl, spotifyUrl, youtubeUrl],
  );
  return privateJson({ ok: true });
}
