"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Profile, Show, Track, UpdatePost } from "@/lib/types";

type StudioProps = {
  adminName: string;
  simulated: boolean;
  preview: boolean;
  profile: Profile;
  tracks: Track[];
  updates: UpdatePost[];
  shows: Show[];
};

export function StudioApp({ adminName, simulated, preview, profile, tracks, updates, shows }: StudioProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function send(url: string, init: RequestInit) {
    setError("");
    setMessage("");
    const response = await fetch(url, init);
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || "That change could not be saved.");
      return false;
    }
    setMessage("Saved.");
    router.refresh();
    return true;
  }

  return (
    <main className="shell studio-grid">
      <aside className="studio-nav">
        <div className="kicker">Studio</div>
        <a href="#music">Post music</a>
        <a href="#updates">Send an update</a>
        <a href="#shows">Shows</a>
        <a href="#site">Site details</a>
      </aside>
      <div className="stack">
        <div>
          <h1 className="display page-title">Studio</h1>
          <p className="muted">Signed in as {adminName}. Post songs, notes, and dates for the public site.</p>
          {simulated ? (
            <p className="notice">This local preview uses a simulated admin viewer. It is not a real sign-in.</p>
          ) : null}
          {preview ? <p className="notice">Preview cannot change the live catalog.</p> : null}
          {message ? <p className="notice">{message}</p> : null}
          {error ? <p className="error">{error}</p> : null}
        </div>

        <section className="card" id="music">
          <h2 className="display">Post music</h2>
          <TrackForm
            tracks={tracks}
            onSubmit={async (form) => {
              const body = new FormData(form);
              return send("/api/studio/tracks", { method: "POST", body });
            }}
            onDelete={async (id) => send(`/api/studio/tracks/${id}`, { method: "DELETE" })}
            onSave={async (id, form) => send(`/api/studio/tracks/${id}`, { method: "PATCH", body: new FormData(form) })}
          />
        </section>

        <section className="card" id="updates">
          <h2 className="display">Send an update</h2>
          <UpdateForm
            tracks={tracks}
            updates={updates}
            onCreate={async (payload) =>
              send("/api/studio/updates", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(payload),
              })
            }
            onDelete={async (id) => send(`/api/studio/updates/${id}`, { method: "DELETE" })}
          />
        </section>

        <section className="card" id="shows">
          <h2 className="display">Shows</h2>
          <ShowForm
            shows={shows}
            onCreate={async (payload) =>
              send("/api/studio/shows", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(payload),
              })
            }
            onDelete={async (id) => send(`/api/studio/shows/${id}`, { method: "DELETE" })}
          />
        </section>

        <section className="card" id="site">
          <h2 className="display">Site details</h2>
          <SiteForm
            profile={profile}
            onSave={async (payload) =>
              send("/api/studio/site", {
                method: "PATCH",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(payload),
              })
            }
          />
        </section>
      </div>
    </main>
  );
}

function TrackForm({
  tracks,
  onSubmit,
  onDelete,
  onSave,
}: {
  tracks: Track[];
  onSubmit: (form: HTMLFormElement) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onSave: (id: string, form: HTMLFormElement) => Promise<boolean>;
}) {
  return (
    <div className="stack">
      <form
        className="stack"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          if (await onSubmit(form)) form.reset();
        }}
      >
        <label className="field">
          <span>Title</span>
          <input name="title" required maxLength={120} />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea name="description" maxLength={2000} />
        </label>
        <label className="field">
          <span>Release date</span>
          <input name="releaseDate" type="date" />
        </label>
        <label className="field">
          <span>Audio file, up to 6 MB</span>
          <input name="audio" type="file" accept="audio/*" required />
        </label>
        <label className="field">
          <span>Cover art, optional</span>
          <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" />
        </label>
        <label className="check">
          <input name="featured" type="checkbox" value="true" />
          Feature this song on the home page
        </label>
        <label className="check">
          <input name="published" type="checkbox" value="true" defaultChecked />
          Publish now
        </label>
        <button className="btn" type="submit">
          Post track
        </button>
      </form>

      {tracks.map((track) => (
        <form
          className="stack"
          key={track.id}
          onSubmit={async (event) => {
            event.preventDefault();
            await onSave(track.id, event.currentTarget);
          }}
        >
          <strong>
            {track.title}
            {track.published ? "" : " · Hidden"}
            {track.isSample ? " · Sample" : ""}
          </strong>
          <label className="field">
            <span>Title</span>
            <input name="title" defaultValue={track.title} required maxLength={120} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea name="description" defaultValue={track.description} maxLength={2000} />
          </label>
          <label className="field">
            <span>Release date</span>
            <input name="releaseDate" type="date" defaultValue={track.releaseDate ?? ""} />
          </label>
          <label className="field">
            <span>Replace audio, optional</span>
            <input name="audio" type="file" accept="audio/*" />
          </label>
          <label className="field">
            <span>Replace cover, optional</span>
            <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label className="check">
            <input name="featured" type="checkbox" value="true" defaultChecked={track.featured} />
            Featured
          </label>
          <label className="check">
            <input name="published" type="checkbox" value="true" defaultChecked={track.published} />
            Published
          </label>
          <div className="links">
            <button className="btn" type="submit">
              Save track
            </button>
            <button className="btn secondary" type="button" onClick={() => void onDelete(track.id)}>
              Delete
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}

function UpdateForm({
  tracks,
  updates,
  onCreate,
  onDelete,
}: {
  tracks: Track[];
  updates: UpdatePost[];
  onCreate: (payload: { title: string; body: string; trackId: string; published: boolean }) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [trackId, setTrackId] = useState("");
  return (
    <div className="stack">
      <form
        className="stack"
        onSubmit={async (event) => {
          event.preventDefault();
          const ok = await onCreate({ title, body, trackId, published: true });
          if (ok) {
            setTitle("");
            setBody("");
            setTrackId("");
          }
        }}
      >
        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={140} />
        </label>
        <label className="field">
          <span>Update</span>
          <textarea value={body} onChange={(event) => setBody(event.target.value)} required maxLength={4000} />
        </label>
        <label className="field">
          <span>Related song, optional</span>
          <select value={trackId} onChange={(event) => setTrackId(event.target.value)}>
            <option value="">None</option>
            {tracks.map((track) => (
              <option key={track.id} value={track.id}>
                {track.title}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Send update
        </button>
      </form>
      {updates.map((update) => (
        <article key={update.id}>
          <strong>{update.title}</strong>
          <p className="muted">{update.body}</p>
          <button className="btn secondary" type="button" onClick={() => void onDelete(update.id)}>
            Delete
          </button>
        </article>
      ))}
    </div>
  );
}

function ShowForm({
  shows,
  onCreate,
  onDelete,
}: {
  shows: Show[];
  onCreate: (payload: {
    title: string;
    venue: string;
    city: string;
    showDate: string;
    ticketUrl: string;
    published: boolean;
  }) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  return (
    <div className="stack">
      <form
        className="stack"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          const ok = await onCreate({
            title: String(data.get("title") ?? ""),
            venue: String(data.get("venue") ?? ""),
            city: String(data.get("city") ?? ""),
            showDate: String(data.get("showDate") ?? ""),
            ticketUrl: String(data.get("ticketUrl") ?? ""),
            published: true,
          });
          if (ok) form.reset();
        }}
      >
        <label className="field">
          <span>Show</span>
          <input name="title" required maxLength={140} />
        </label>
        <label className="field">
          <span>Venue</span>
          <input name="venue" required maxLength={140} />
        </label>
        <label className="field">
          <span>City</span>
          <input name="city" required maxLength={120} />
        </label>
        <label className="field">
          <span>Date</span>
          <input name="showDate" type="date" required />
        </label>
        <label className="field">
          <span>Ticket link, optional https</span>
          <input name="ticketUrl" type="url" placeholder="https://" />
        </label>
        <button className="btn" type="submit">
          Add show
        </button>
      </form>
      {shows.map((show) => (
        <article key={show.id}>
          <strong>{show.title}</strong>
          <p className="muted">
            {show.showDate} · {show.venue}, {show.city}
          </p>
          <button className="btn secondary" type="button" onClick={() => void onDelete(show.id)}>
            Delete
          </button>
        </article>
      ))}
    </div>
  );
}

function SiteForm({
  profile,
  onSave,
}: {
  profile: Profile;
  onSave: (payload: Profile) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState(profile);
  return (
    <form
      className="stack"
      onSubmit={async (event) => {
        event.preventDefault();
        await onSave(draft);
      }}
    >
      {(
        [
          ["artistName", "Artist name"],
          ["tagline", "Tagline"],
          ["hometown", "Hometown"],
          ["contactEmail", "Contact email"],
          ["instagramUrl", "Instagram"],
          ["spotifyUrl", "Spotify"],
          ["youtubeUrl", "YouTube"],
        ] as const
      ).map(([key, label]) => (
        <label className="field" key={key}>
          <span>{label}</span>
          <input value={draft[key]} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
        </label>
      ))}
      <label className="field">
        <span>About</span>
        <textarea value={draft.about} onChange={(event) => setDraft({ ...draft, about: event.target.value })} />
      </label>
      <button className="btn" type="submit">
        Save site details
      </button>
    </form>
  );
}
