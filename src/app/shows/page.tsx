import { Suspense } from "react";
import { formatDate } from "@/components/site-chrome";
import { listShows } from "@/lib/catalog";

export default function ShowsPage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading…</p></main>}>
      <ShowsContent />
    </Suspense>
  );
}

async function ShowsContent() {
  const shows = await listShows(false);
  return (
    <main className="shell section">
      <div className="kicker">Live</div>
      <h1 className="display page-title">Shows</h1>
      {shows.length === 0 ? <p className="muted">No shows posted yet.</p> : null}
      {shows.map((show) => (
        <article className="show-row" key={show.id}>
          <div className="muted">{formatDate(show.showDate)}</div>
          <h2 className="display" style={{ margin: "6px 0" }}>
            {show.title}
          </h2>
          <p className="muted">
            {show.venue}, {show.city}
          </p>
          {show.ticketUrl ? (
            <p>
              <a href={show.ticketUrl}>Tickets</a>
            </p>
          ) : null}
          {show.isSample ? <div className="sample-note">Sample date</div> : null}
        </article>
      ))}
    </main>
  );
}
