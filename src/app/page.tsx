import Link from "next/link";
import { Suspense } from "react";
import { Cover } from "@/components/cover";
import { PlayButton } from "@/components/player";
import { formatDate } from "@/components/site-chrome";
import { TrackList } from "@/components/track-list";
import { getProfile, listShows, listTracks, listUpdates } from "@/lib/catalog";

export default function HomePage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading…</p></main>}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [profile, tracks, updates, shows] = await Promise.all([
    getProfile(),
    listTracks(false),
    listUpdates(false),
    listShows(false),
  ]);
  const featured = tracks.find((track) => track.featured) ?? tracks[0];
  const latest = updates[0];
  const nextShow = shows[0];

  return (
    <main className="shell">
      <section className="hero">
        <div className="kicker">Official music site</div>
        <h1 className="display">{profile.artistName}</h1>
        <p className="lede">{profile.tagline}</p>
      </section>

      {featured ? (
        <section className="section">
          <div className="card grid-2">
            <div>
              <div className="kicker">Featured</div>
              <h2 className="display">{featured.title}</h2>
              <p className="lede">{featured.description}</p>
              {featured.isSample ? <div className="sample-note">Sample track until a real song is posted</div> : null}
              <div style={{ marginTop: 18 }}>
                <PlayButton track={featured} />
              </div>
            </div>
            <Cover track={featured} size={220} />
          </div>
        </section>
      ) : null}

      <section className="section grid-2">
        <div>
          <h2 className="display">Latest songs</h2>
          <TrackList tracks={tracks.slice(0, 4)} />
          <p>
            <Link href="/music">See the full catalog</Link>
          </p>
        </div>
        <div className="stack">
          <article className="card">
            <div className="kicker">Latest update</div>
            {latest ? (
              <>
                <h3 className="display">{latest.title}</h3>
                <p className="muted">{latest.body}</p>
                <Link href="/updates">All updates</Link>
              </>
            ) : (
              <p className="muted">No updates yet.</p>
            )}
          </article>
          <article className="card">
            <div className="kicker">Next show</div>
            {nextShow ? (
              <>
                <h3 className="display">{nextShow.title}</h3>
                <p className="muted">
                  {formatDate(nextShow.showDate)} · {nextShow.venue}, {nextShow.city}
                </p>
                <Link href="/shows">All shows</Link>
              </>
            ) : (
              <p className="muted">No upcoming shows posted.</p>
            )}
          </article>
        </div>
      </section>
    </main>
  );
}
