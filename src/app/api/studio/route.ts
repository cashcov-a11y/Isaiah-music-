import { privateJson, requireAdmin } from "@/lib/admin";
import { getProfile, listShows, listTracks, listUpdates } from "@/lib/catalog";

export async function GET(request: Request) {
  const identity = await requireAdmin(request);
  if (identity instanceof Response) return identity;
  const [profile, tracks, updates, shows] = await Promise.all([
    getProfile(),
    listTracks(true),
    listUpdates(true),
    listShows(true),
  ]);
  return privateJson({ profile, tracks, updates, shows });
}
