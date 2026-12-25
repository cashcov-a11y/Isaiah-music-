import { Suspense } from "react";
import { TrackList } from "@/components/track-list";
import { listTracks } from "@/lib/catalog";

export default function MusicPage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading…</p></main>}>
      <MusicContent />
    </Suspense>
  );
}

async function MusicContent() {
  const tracks = await listTracks(false);
  return (
    <main className="shell section">
      <div className="kicker">Catalog</div>
      <h1 className="display page-title">Music</h1>
      <TrackList tracks={tracks} />
    </main>
  );
}
