import { limits, sniffAudio, sniffImage, wavDurationSeconds } from "./media";

export async function readUpload(
  file: FormDataEntryValue | null,
  kind: "audio" | "cover",
): Promise<{ bytes: Buffer; mime: string; name: string; durationSeconds: number | null } | { error: string } | null> {
  if (file == null || file === "") return null;
  if (!(file instanceof File) || file.size === 0) return null;
  const limit = kind === "audio" ? limits.audio : limits.cover;
  if (file.size > limit) {
    return { error: kind === "audio" ? "Audio must be 6 MB or smaller." : "Cover art must be 1.5 MB or smaller." };
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = kind === "audio" ? sniffAudio(bytes) : sniffImage(bytes);
  if (!mime) {
    return {
      error:
        kind === "audio"
          ? "Use a WAV, MP3, OGG, FLAC, M4A, or WebM audio file."
          : "Use a JPEG, PNG, or WebP cover.",
    };
  }
  const name = file.name.replace(/[^\w.\- ]+/g, "").slice(0, 80) || (kind === "audio" ? "track" : "cover");
  return {
    bytes,
    mime,
    name,
    durationSeconds: kind === "audio" ? wavDurationSeconds(bytes) : null,
  };
}

export function mediaResponse(request: Request, mime: string, bytes: Uint8Array, filename: string): Response {
  const range = request.headers.get("range");
  const total = bytes.byteLength;
  const headers = new Headers({
    "content-type": mime,
    "accept-ranges": "bytes",
    "cache-control": "private, no-store",
    "content-disposition": `inline; filename="${filename.replace(/"/g, "")}"`,
  });

  if (!range) {
    headers.set("content-length", String(total));
    return new Response(Buffer.from(bytes), { status: 200, headers });
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match) {
    headers.set("content-range", `bytes */${total}`);
    return new Response(null, { status: 416, headers });
  }
  const start = match[1] === "" ? Math.max(total - Number(match[2] || 0), 0) : Number(match[1]);
  const end = match[2] === "" || match[1] === "" ? total - 1 : Number(match[2]);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
    headers.set("content-range", `bytes */${total}`);
    return new Response(null, { status: 416, headers });
  }
  const safeEnd = Math.min(end, total - 1);
  const slice = bytes.subarray(start, safeEnd + 1);
  headers.set("content-range", `bytes ${start}-${safeEnd}/${total}`);
  headers.set("content-length", String(slice.byteLength));
  return new Response(Buffer.from(slice), { status: 206, headers });
}
