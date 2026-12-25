import { Suspense } from "react";
import { StudioApp } from "@/components/studio-app";
import { readAdminAccess } from "@/lib/admin";
import { getProfile, listShows, listTracks, listUpdates } from "@/lib/catalog";

export default function StudioPage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading the studio…</p></main>}>
      <StudioContent />
    </Suspense>
  );
}

async function StudioContent() {
  const access = await readAdminAccess();
  if (!access.ok) {
    return (
      <main className="shell section">
        <div className="kicker">Studio</div>
        <h1 className="display page-title">Admin only</h1>
        <p className="lede">
          {access.reason === "signed-out"
            ? "The studio opens for the signed-in site admin. Listeners can use Music, Updates, and Shows."
            : "This account can listen. Posting music and sending updates is limited to the admin."}
        </p>
      </main>
    );
  }

  const [profile, tracks, updates, shows] = await Promise.all([
    getProfile(),
    listTracks(true),
    listUpdates(true),
    listShows(true),
  ]);

  return (
    <StudioApp
      adminName={access.name}
      simulated={access.simulated}
      preview={access.preview}
      profile={profile}
      tracks={tracks}
      updates={updates}
      shows={shows}
    />
  );
}
