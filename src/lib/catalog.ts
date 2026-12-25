import { sql } from "./db";
import { renderSampleWav } from "./media";
import type { Profile, Show, Track, UpdatePost } from "./types";

type ProfileRow = {
  artist_name: string;
  tagline: string;
  about: string;
  hometown: string;
  contact_email: string;
  instagram_url: string;
  spotify_url: string;
  youtube_url: string;
};

type TrackRow = {
  id: string;
  title: string;
  description: string;
  release_date: string | Date | null;
  featured: boolean;
  published: boolean;
  is_sample: boolean;
  duration_seconds: number | null;
  has_cover: boolean;
  created_at: string | Date;
};

type UpdateRow = {
  id: string;
  title: string;
  body: string;
  track_id: string | null;
  track_title: string | null;
  published: boolean;
  is_sample: boolean;
  created_at: string | Date;
};

type ShowRow = {
  id: string;
  title: string;
  venue: string;
  city: string;
  show_date: string | Date;
  ticket_url: string;
  published: boolean;
  is_sample: boolean;
};

const seedLock = globalThis as unknown as { catalogSeed?: Promise<void> };

export async function ensureSeed(): Promise<void> {
  seedLock.catalogSeed ??= seedCatalog().catch((error: unknown) => {
    seedLock.catalogSeed = undefined;
    throw error;
  });
  await seedLock.catalogSeed;
}

async function seedCatalog(): Promise<void> {
  const existing = await sql<{ name: string }>("select name from app_seed where name = $1", ["catalog"]);
  if (existing.length > 0) return;

  const samples = [
    {
      id: "11111111-1111-4111-8111-111111111111",
      title: "Night Window",
      description: "Sample sketch. Replace this with the real recording from the studio.",
      featured: true,
      seed: 0,
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      title: "Slow Gold",
      description: "Sample sketch for the catalog player.",
      featured: false,
      seed: 1,
    },
    {
      id: "33333333-3333-4333-8333-333333333333",
      title: "After the Set",
      description: "Sample sketch. Hide or delete it once the real songs are posted.",
      featured: false,
      seed: 2,
    },
  ];

  for (const sample of samples) {
    const wav = renderSampleWav(sample.seed, 10);
    await sql(
      `insert into tracks (
        id, title, description, release_date, featured, published, is_sample,
        duration_seconds, audio_mime, audio_name, audio_bytes
      ) values ($1, $2, $3, $4, $5, true, true, $6, $7, $8, $9)
      on conflict (id) do nothing`,
      [
        sample.id,
        sample.title,
        sample.description,
        "2026-12-01",
        sample.featured,
        10,
        "audio/wav",
        `${sample.title.toLowerCase().replace(/\s+/g, "-")}.wav`,
        wav,
      ],
    );
  }

  await sql(
    `insert into updates (id, title, body, track_id, published, is_sample)
     values
      ($1, $2, $3, $4, true, true),
      ($5, $6, $7, null, true, true)
     on conflict (id) do nothing`,
    [
      "44444444-4444-4444-8444-444444444444",
      "The catalog is ready for real songs",
      "These first tracks are samples so the player has something to play. Post a recording from the studio and this note can come down.",
      samples[0].id,
      "55555555-5555-4555-8555-555555555555",
      "Updates will land here",
      "Use the studio to send a note when a song is out, a show is booked, or there is news worth sharing.",
    ],
  );

  await sql(
    `insert into shows (id, title, venue, city, show_date, ticket_url, published, is_sample)
     values
      ($1, $2, $3, $4, $5, '', true, true),
      ($6, $7, $8, $9, $10, '', true, true)
     on conflict (id) do nothing`,
    [
      "66666666-6666-4666-8666-666666666666",
      "Sample listening night",
      "Room to be announced",
      "City to be announced",
      "2027-02-14",
      "77777777-7777-4777-8777-777777777777",
      "Sample late set",
      "Room to be announced",
      "City to be announced",
      "2027-03-21",
    ],
  );

  await sql("insert into app_seed (name) values ($1) on conflict (name) do nothing", ["catalog"]);
}

export async function getProfile(): Promise<Profile> {
  await ensureSeed();
  const rows = await sql<ProfileRow>("select * from site_profile where id = 1");
  const row = rows[0];
  return {
    artistName: row?.artist_name ?? "Isaiah",
    tagline: row?.tagline ?? "",
    about: row?.about ?? "",
    hometown: row?.hometown ?? "",
    contactEmail: row?.contact_email ?? "",
    instagramUrl: row?.instagram_url ?? "",
    spotifyUrl: row?.spotify_url ?? "",
    youtubeUrl: row?.youtube_url ?? "",
  };
}

export async function listTracks(includeUnpublished: boolean): Promise<Track[]> {
  await ensureSeed();
  const rows = await sql<TrackRow>(
    `select id, title, description, release_date, featured, published, is_sample, duration_seconds,
            (cover_bytes is not null) as has_cover, created_at
     from tracks
     where ($1::boolean or published = true)
     order by featured desc, created_at desc`,
    [includeUnpublished],
  );
  return rows.map(mapTrack);
}

export async function listUpdates(includeUnpublished: boolean): Promise<UpdatePost[]> {
  await ensureSeed();
  const rows = await sql<UpdateRow>(
    `select updates.id, updates.title, updates.body, updates.track_id, tracks.title as track_title,
            updates.published, updates.is_sample, updates.created_at
     from updates
     left join tracks on tracks.id = updates.track_id
     where ($1::boolean or updates.published = true)
     order by updates.created_at desc`,
    [includeUnpublished],
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    trackId: row.track_id,
    trackTitle: row.track_title,
    published: row.published,
    isSample: row.is_sample,
    createdAt: toIso(row.created_at),
  }));
}

export async function listShows(includeUnpublished: boolean): Promise<Show[]> {
  await ensureSeed();
  const rows = await sql<ShowRow>(
    `select id, title, venue, city, show_date, ticket_url, published, is_sample
     from shows
     where ($1::boolean or published = true)
     order by show_date asc, created_at asc`,
    [includeUnpublished],
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    venue: row.venue,
    city: row.city,
    showDate: toDate(row.show_date),
    ticketUrl: row.ticket_url,
    published: row.published,
    isSample: row.is_sample,
  }));
}

export async function getTrackMedia(
  id: string,
  kind: "audio" | "cover",
): Promise<{ mime: string; bytes: Uint8Array; published: boolean; name: string } | null> {
  await ensureSeed();
  if (!isUuid(id)) return null;
  if (kind === "audio") {
    const rows = await sql<{ audio_mime: string; audio_bytes: unknown; published: boolean; audio_name: string }>(
      "select audio_mime, audio_bytes, published, audio_name from tracks where id = $1",
      [id],
    );
    const row = rows[0];
    if (!row) return null;
    return { mime: row.audio_mime, bytes: asMedia(row.audio_bytes), published: row.published, name: row.audio_name };
  }
  const rows = await sql<{ cover_mime: string | null; cover_bytes: unknown; published: boolean; title: string }>(
    "select cover_mime, cover_bytes, published, title from tracks where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row?.cover_mime || row.cover_bytes == null) return null;
  return { mime: row.cover_mime, bytes: asMedia(row.cover_bytes), published: row.published, name: row.title };
}

function mapTrack(row: TrackRow): Track {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    releaseDate: row.release_date ? toDate(row.release_date) : null,
    featured: row.featured,
    published: row.published,
    isSample: row.is_sample,
    durationSeconds: row.duration_seconds,
    hasCover: row.has_cover,
    createdAt: toIso(row.created_at),
  };
}

function toDate(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function toIso(value: string | Date): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function asMedia(value: unknown): Uint8Array {
  if (value instanceof Uint8Array) return value;
  if (Buffer.isBuffer(value)) return new Uint8Array(value);
  throw new Error("Stored media was unreadable");
}
