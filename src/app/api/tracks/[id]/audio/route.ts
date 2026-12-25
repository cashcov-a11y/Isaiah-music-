import { getTrackMedia } from "@/lib/catalog";
import { mediaResponse } from "@/lib/http";
import { requestUnlocked } from "@/lib/studio-gate";

export async function GET(request: Request, context: RouteContext<"/api/tracks/[id]/audio">) {
  const { id } = await context.params;
  const media = await getTrackMedia(id, "audio");
  if (!media) return new Response("Not found", { status: 404 });
  if (!media.published) {
    if (!(await requestUnlocked(request))) return new Response("Not found", { status: 404 });
  }
  return mediaResponse(request, media.mime, media.bytes, media.name);
}
