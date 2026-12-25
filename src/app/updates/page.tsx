import { Suspense } from "react";
import { formatDate } from "@/components/site-chrome";
import { listUpdates } from "@/lib/catalog";

export default function UpdatesPage() {
  return (
    <Suspense fallback={<main className="shell section"><p className="muted">Loading…</p></main>}>
      <UpdatesContent />
    </Suspense>
  );
}

async function UpdatesContent() {
  const updates = await listUpdates(false);
  return (
    <main className="shell section">
      <div className="kicker">From the studio</div>
      <h1 className="display page-title">Updates</h1>
      {updates.length === 0 ? <p className="muted">No updates yet.</p> : null}
      {updates.map((update) => (
        <article className="update-row" key={update.id}>
          <div className="muted">{formatDate(update.createdAt)}</div>
          <h2 className="display" style={{ margin: "6px 0" }}>
            {update.title}
          </h2>
          <p>{update.body}</p>
          {update.trackTitle ? <p className="muted">Tied to {update.trackTitle}</p> : null}
          {update.isSample ? <div className="sample-note">Sample update</div> : null}
        </article>
      ))}
    </main>
  );
}
