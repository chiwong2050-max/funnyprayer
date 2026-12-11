# Deploying FunnyPrayer

FunnyPrayer is a Next.js app in `apps/web`, backed by PostgreSQL. It runs on your
own Linux server with Node.js 22 and can sit behind nginx with TLS.

The domain is not registered yet. The site address comes from the `APP_URL`
environment variable (then `SITE_URL`, then the built-in default
`https://funnyprayer.app`). Nothing else in the code hard-codes the domain, so
set `APP_URL` to the real address once it exists.

## Requirements

- Node.js 22 (see `.nvmrc`).
- Yarn 4 (pinned in `package.json`; the workspace uses Yarn, not npm).
- A PostgreSQL database.

## Install and build

From the project root:

```bash
YARN_ENABLE_IMMUTABLE_INSTALLS=false yarn install
cd apps/web && yarn build
```

## Start

From the project root:

```bash
cd apps/web && yarn start -p "${PORT:-3064}"
```

This uses your host's `PORT`, falling back to `3064` when it is unset or empty.

## Database

Create an empty PostgreSQL database, point `DATABASE_URL` at it, and load the
schema (which creates the tables plus the initial categories, prayers and the
daily schedule):

```bash
psql "$DATABASE_URL" -f apps/web/docs/schema.sql
```

Then create the better-auth tables (user, session, account, verification), which
sign-in and the admin area need. This also needs `DATABASE_URL`:

```bash
cd apps/web && node scripts/migrate-auth.mjs
```

Run both once, on an empty database. The app never creates or migrates tables at
startup.

## Environment variables

Set these in your host's environment settings. Values are not listed here.

Required:

- `DATABASE_URL`
- `APP_URL`
- `BETTER_AUTH_SECRET`

Optional:

- `SITE_URL`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_TRUSTED_ORIGINS`
- `ADMIN_EMAILS` — who may open `/admin`; empty = nobody
- `DAILY_TIMEZONE` — default `UTC`
- `NEXT_PUBLIC_APP_NAME`
- `CONTACT_EMAIL`
- `NEXT_PUBLIC_AUTH_PROVIDERS`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `APPLE_CLIENT_ID`
- `APPLE_CLIENT_SECRET`
- `APPLE_APP_BUNDLE_IDENTIFIER`
- `S3_BUCKET`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_REGION`
- `S3_ENDPOINT`
- `S3_PUBLIC_URL`

See `.env.example` and `MIGRATION.md` for what each one does.
