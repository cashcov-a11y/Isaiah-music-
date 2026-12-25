import { Suspense } from "react";
import { StudioApp } from "@/components/studio-app";
import { StudioGateForm } from "@/components/studio-gate-form";
import { getProfile, listShows, listTracks, listUpdates } from "@/lib/catalog";
import { studioUnlocked } from "@/lib/studio-gate";
import { connection } from "next/server";

export default function StudioPage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading the studio…</p></main>}>
      <StudioContent />
    </Suspense>
  );
}

async function StudioContent() {
  await connection();
  if (!(await studioUnlocked())) return <StudioGateForm />;

  const [profile, tracks, updates, shows] = await Promise.all([
    getProfile(),
    listTracks(true),
    listUpdates(true),
    listShows(true),
  ]);

  return <StudioApp profile={profile} tracks={tracks} updates={updates} shows={shows} />;
}
