import { Suspense } from "react";
import { getProfile } from "@/lib/catalog";

export default function AboutPage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading…</p></main>}>
      <AboutContent />
    </Suspense>
  );
}

async function AboutContent() {
  const profile = await getProfile();
  return (
    <main className="shell section">
      <div className="kicker">About</div>
      <h1 className="display page-title">{profile.artistName}</h1>
      {profile.hometown ? <p className="muted">{profile.hometown}</p> : null}
      <p className="lede" style={{ whiteSpace: "pre-wrap" }}>
        {profile.about}
      </p>
    </main>
  );
}
