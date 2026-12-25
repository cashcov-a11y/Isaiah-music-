export type Profile = {
  artistName: string;
  tagline: string;
  about: string;
  hometown: string;
  contactEmail: string;
  instagramUrl: string;
  spotifyUrl: string;
  youtubeUrl: string;
};

export type Track = {
  id: string;
  title: string;
  description: string;
  releaseDate: string | null;
  featured: boolean;
  published: boolean;
  isSample: boolean;
  durationSeconds: number | null;
  hasCover: boolean;
  createdAt: string;
};

export type UpdatePost = {
  id: string;
  title: string;
  body: string;
  trackId: string | null;
  trackTitle: string | null;
  published: boolean;
  isSample: boolean;
  createdAt: string;
};

export type Show = {
  id: string;
  title: string;
  venue: string;
  city: string;
  showDate: string;
  ticketUrl: string;
  published: boolean;
  isSample: boolean;
};
