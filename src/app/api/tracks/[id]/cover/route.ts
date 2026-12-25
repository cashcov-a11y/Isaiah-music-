import { readAdminAccess } from "@/lib/admin";
import { getTrackMedia } from "@/lib/catalog";
import { mediaResponse } from "@/lib/http";

export async function GET(request: Request, context: RouteContext<"/api/tracks/[id]/cover">) {
  const { id } = await context.params;
  const media = await getTrackMedia(id, "cover");
  if (!media) return new Response("Not found", { status: 404 });
  if (!media.published) {
    const access = await readAdminAccess();
    if (!access.ok) return new Response("Not found", { status: 404 });
  }
  return mediaResponse(request, media.mime, media.bytes, "cover");
}
