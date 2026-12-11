# FunnyPrayer

A warm, family-friendly prayer app where people share short prayers written with humour and kindness.

## What is inside

- **Home** — today's funny prayer in a big card, with "Made me smile", "Save" and "Send to a friend".
- **Browse** (`/prayers`) — search (with voice-fill mic), category filter, sort by Newest / A to Z / Most smiles, real page numbers (12 per page).
- **Prayer page** (`/prayer/[slug]`) — the prayer, a share card image generated in the browser, related prayers.
- **Daily archive** (`/day/[yyyy-mm-dd]`) — any day's prayer, with previous/next links.
- **Submit a prayer** (`/submit`) — self-serve form with rules panel, honeypot and review queue.
- **Send to a friend** (`/send`) — builds a friendly message and uses the phone share sheet, with copy fallback.
- **Saved prayers** (`/saved`) — remembered on the device, no account needed.
- **About, FAQ, Terms, Privacy, Contact, Report** — plain, honest pages.
- **Admin** (`/admin`) — review submissions, manage the daily schedule, read reports and feedback, export CSV, audit log.
- **Embed** (`/embed`) — chrome-free page for iframes.

## Docs

- [docs/ROUTES.md](docs/ROUTES.md) — every page and API route.
- [docs/MIGRATION.md](docs/MIGRATION.md) — how to run it on your own server and port it into an existing site.

## Setup

1. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL` (any Postgres database).
2. Run the SQL in `docs/schema.sql` to create the tables.
3. `yarn install && yarn dev` and open http://localhost:3000.

## The one rule

Funny but kind. Respectful of God, faith, and everyone's beliefs. Never rude, crude or hurtful.
