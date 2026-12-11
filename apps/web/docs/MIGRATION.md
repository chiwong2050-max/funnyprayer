# Migration guide

How to run FunnyPrayer on your own server, and how to fold it into an existing site (including as a WordPress companion).

## 1. Run it on your own server

### What you need

- Node.js 20+
- A PostgreSQL 15+ database (Neon, Supabase, RDS, or your own box)

### Steps

1. **Copy the `apps/web` folder** to your server. That folder is the whole app.
2. **Install dependencies:** `yarn install` (or `npm install`).
3. **Create the database tables** by running the SQL in `docs/schema.sql` against your Postgres database:
   ```
   psql $DATABASE_URL -f docs/schema.sql
   ```
4. **Set environment variables** (see `.env.example`):
   - `DATABASE_URL` — your Postgres connection string.
   - `NEXT_PUBLIC_APP_URL` — the public URL, used in share links.
   - `DAILY_TIMEZONE` — IANA timezone for "today" (default `UTC`).
5. **Build and run:**
   ```
   yarn build
   yarn start
   ```
   The app listens on port 3000. Put it behind nginx/Caddy with TLS as usual.

### Seeding

The seed data (12 categories, 60 original prayers, a 365-day daily schedule) lives in `docs/schema.sql` after the table definitions. Run the whole file once on an empty database and you are ready to go.

## 2. Port it into an existing site

The app was built as a companion tool, so it separates cleanly:

### Option A — embed it (easiest)

The page at `/embed` has no header, footer, or site chrome. Put it in an iframe on any page of your existing site:

```html
<iframe
  src="https://your-funnyprayer-host.example.com/embed"
  style="width:100%;max-width:480px;height:640px;border:0;border-radius:16px"
  title="FunnyPrayer — today's prayer"
></iframe>
```

### Option B — link to it

Keep your existing site and link to the FunnyPrayer host for browse/search/submit pages. The pages are mobile-first and work standalone.

### Option C — port the code into your own stack

The structure is deliberately simple:

- **Business logic lives only in the API layer** (`src/app/api/**`). Screens never touch the database directly — they call `/api/prayers`, `/api/daily`, etc. To move to another backend, re-implement those endpoints; the screens stay unchanged.
- **Database schema** is plain SQL (`docs/schema.sql`) — portable to any Postgres.
- **Settings come from environment variables** (`.env.example`) — nothing is hard-coded.
- **Screens are plain React pages** in `src/app/**` with no framework-specific magic beyond Next.js routing.

To port to WordPress: keep the API layer as a small Node service (or re-implement the endpoints as PHP/REST endpoints returning the same JSON shapes), then embed `/embed` or call the API from your theme.

## 3. Data model at a glance

- `prayers` — the content. `status` is `pending` / `published` / `hidden`. `source` is `editor` or `visitor`.
- `daily_schedule` — one prayer per date, pre-planned for the year.
- `saved_prayers` — device-scoped saves (random device id, no accounts).
- `prayer_reports`, `feedback` — moderation and the footer form.
- `audit_log` — admin actions.
- `newsletter_signups` — ready for a future newsletter feature.

## 4. Things to know

- No payments, no ads, no AI features, no accounts. Nothing to configure there.
- The "Made me smile" counter is a real count of taps — no fake numbers anywhere.
- Admin (`/admin`) and every `/api/admin/*` route require a signed-in user whose email is listed in `ADMIN_EMAILS` (comma-separated, case-insensitive). When `ADMIN_EMAILS` is empty or unset, nobody may open it.
