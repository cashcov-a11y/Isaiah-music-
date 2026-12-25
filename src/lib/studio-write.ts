import { sql } from "./db";

export async function clearOtherFeatured(trackId: string): Promise<void> {
  await sql("update tracks set featured = false, updated_at = now() where featured = true and id <> $1", [trackId]);
}
