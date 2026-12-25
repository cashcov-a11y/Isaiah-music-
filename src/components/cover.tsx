import type { Track } from "@/lib/types";

const palettes = [
  ["#e3a15c", "#6d3b24"],
  ["#d7c4a3", "#3d4a3a"],
  ["#c9846a", "#243044"],
  ["#e7d7b8", "#5a4632"],
];

export function Cover({ track, size = 64 }: { track: Track; size?: number }) {
  if (track.hasCover) {
    return (
      // Covers are served by the app, including unpublished ones for the admin.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="cover"
        src={`/api/tracks/${track.id}/cover`}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    );
  }
  const palette = palettes[track.title.length % palettes.length];
  return (
    <div
      className="cover"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, ${palette[0]}, ${palette[1]})`,
      }}
      aria-hidden="true"
    >
      {track.title.slice(0, 1)}
    </div>
  );
}
