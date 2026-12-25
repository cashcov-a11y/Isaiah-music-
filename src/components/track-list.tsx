"use client";

import { Cover } from "./cover";
import { PlayButton } from "./player";
import { formatDate, formatDuration } from "./site-chrome";
import type { Track } from "@/lib/types";

export function TrackList({ tracks }: { tracks: Track[] }) {
  if (tracks.length === 0) {
    return <p className="muted">No songs are posted yet.</p>;
  }
  return (
    <div>
      {tracks.map((track) => (
        <article className="track-row" key={track.id}>
          <Cover track={track} />
          <div>
            <strong>{track.title}</strong>
            <div className="muted">
              {[track.releaseDate ? formatDate(track.releaseDate) : null, formatDuration(track.durationSeconds)]
                .filter(Boolean)
                .join(" · ")}
            </div>
            {track.description ? <p className="muted">{track.description}</p> : null}
            {track.isSample ? <div className="sample-note">Sample track</div> : null}
          </div>
          <PlayButton track={track} />
        </article>
      ))}
    </div>
  );
}
