create table if not exists site_profile (
  id integer primary key,
  artist_name text not null,
  tagline text not null,
  about text not null,
  hometown text not null default '',
  contact_email text not null default '',
  instagram_url text not null default '',
  spotify_url text not null default '',
  youtube_url text not null default '',
  updated_at timestamptz not null default now(),
  constraint site_profile_singleton check (id = 1)
);

insert into site_profile (id, artist_name, tagline, about)
values (
  1,
  'Isaiah',
  'New songs, notes from the studio, and the next places to hear them.',
  'This is sample text. Replace it from the studio with the real story: where the songs come from, what the live set feels like, and what is coming next.'
)
on conflict (id) do nothing;

create table if not exists tracks (
  id uuid primary key,
  title text not null,
  description text not null default '',
  release_date date,
  featured boolean not null default false,
  published boolean not null default true,
  is_sample boolean not null default false,
  duration_seconds integer,
  audio_mime text not null,
  audio_name text not null,
  audio_bytes bytea not null,
  cover_mime text,
  cover_bytes bytea,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists updates (
  id uuid primary key,
  title text not null,
  body text not null,
  track_id uuid references tracks (id) on delete set null,
  published boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists shows (
  id uuid primary key,
  title text not null,
  venue text not null,
  city text not null,
  show_date date not null,
  ticket_url text not null default '',
  published boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists app_seed (
  name text primary key,
  applied_at timestamptz not null default now()
);

create index if not exists tracks_published_created_idx on tracks (published, created_at desc);
create index if not exists updates_published_created_idx on updates (published, created_at desc);
create index if not exists shows_published_date_idx on shows (published, show_date);
