# Isaiah music

A music site for posting songs, updates, shows, and the artist page.

- Public pages: Home, Music, Updates, Shows, About
- Studio: post a track, send an update, add a show, and edit the site details

The studio is limited to the signed-in admin. Sample songs, notes, and dates are placeholders until real ones are posted.

## Local

```bash
npm install
env -u DATABASE_URL npm run dev
```

Local runs keep data in `.pglite/`. A published app uses its own Postgres database.
