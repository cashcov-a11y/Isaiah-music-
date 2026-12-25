"use client";

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { Track } from "@/lib/types";

type PlayerContextValue = {
  current: Track | null;
  playing: boolean;
  play: (track: Track) => void;
  toggle: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ tracks, children }: { tracks: Track[]; children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const current = tracks.find((track) => track.id === currentId) ?? null;

  const value = useMemo<PlayerContextValue>(
    () => ({
      current,
      playing,
      play: (track) => {
        setCurrentId(track.id);
        setPlaying(true);
        queueMicrotask(() => {
          const audio = audioRef.current;
          if (!audio) return;
          if (audio.dataset.track !== track.id) {
            audio.src = `/api/tracks/${track.id}/audio`;
            audio.dataset.track = track.id;
          }
          void audio.play();
        });
      },
      toggle: () => {
        const audio = audioRef.current;
        if (!audio || !current) return;
        if (audio.paused) {
          void audio.play();
          setPlaying(true);
        } else {
          audio.pause();
          setPlaying(false);
        }
      },
    }),
    [current, playing],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <div className="player">
        <div className="shell">
          <div className="player-copy">
            <div className="kicker">{current ? "Now playing" : "Player"}</div>
            <strong>{current ? current.title : "Choose a song"}</strong>
            <div className="muted">{current?.description || "The catalog player stays with you across the site."}</div>
          </div>
          <audio
            ref={audioRef}
            controls
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
        </div>
      </div>
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("Player is missing");
  return value;
}

export function PlayButton({ track }: { track: Track }) {
  const player = usePlayer();
  const active = player.current?.id === track.id && player.playing;
  return (
    <button
      className="play-btn"
      type="button"
      aria-pressed={active}
      onClick={() => (player.current?.id === track.id ? player.toggle() : player.play(track))}
    >
      {active ? "Pause" : "Play"}
    </button>
  );
}
