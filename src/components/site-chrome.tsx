import Link from "next/link";
import { NavLinks } from "./nav-links";
import type { Profile } from "@/lib/types";

export function SiteHeader({ profile }: { profile: Profile }) {
  return (
    <header className="site-header">
      <div className="shell">
        <Link className="brand" href="/">
          {profile.artistName}
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}

export function SiteFooter({ profile }: { profile: Profile }) {
  return (
    <footer className="site-footer">
      <div className="shell">
        <span>
          {profile.artistName}
          {profile.hometown ? ` · ${profile.hometown}` : ""}
        </span>
        <div className="links">
          {profile.instagramUrl ? <a href={profile.instagramUrl}>Instagram</a> : null}
          {profile.spotifyUrl ? <a href={profile.spotifyUrl}>Spotify</a> : null}
          {profile.youtubeUrl ? <a href={profile.youtubeUrl}>YouTube</a> : null}
          {profile.contactEmail ? <a href={`mailto:${profile.contactEmail}`}>Contact</a> : null}
        </div>
      </div>
    </footer>
  );
}

export function formatDate(value: string): string {
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const mins = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${mins}:${rest.toString().padStart(2, "0")}`;
}
