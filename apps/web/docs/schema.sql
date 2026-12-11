-- FunnyPrayer schema + seed
-- Run once on an empty PostgreSQL database: psql $DATABASE_URL -f docs/schema.sql

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE prayers (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL CHECK (char_length(body) <= 800),
  category TEXT NOT NULL REFERENCES categories(slug),
  author_display TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','hidden')),
  is_daily BOOLEAN NOT NULL DEFAULT false,
  daily_date DATE,
  source TEXT NOT NULL DEFAULT 'editor' CHECK (source IN ('editor','visitor')),
  thanks_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_prayers_status_category ON prayers(status, category);
CREATE INDEX idx_prayers_created_at ON prayers(created_at DESC);

CREATE TABLE prayer_reports (
  id SERIAL PRIMARY KEY,
  prayer_id INTEGER NOT NULL REFERENCES prayers(id),
  reason TEXT NOT NULL,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE feedback (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'problem' CHECK (type IN ('problem','idea')),
  message TEXT NOT NULL,
  email TEXT,
  page TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','done')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE saved_prayers (
  id SERIAL PRIMARY KEY,
  device_id TEXT NOT NULL,
  prayer_id INTEGER NOT NULL REFERENCES prayers(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (device_id, prayer_id)
);

CREATE TABLE daily_schedule (
  date DATE PRIMARY KEY,
  prayer_id INTEGER NOT NULL REFERENCES prayers(id)
);

CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  actor TEXT NOT NULL DEFAULT 'admin',
  action TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE newsletter_signups (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categories
INSERT INTO categories (slug, name, emoji, sort) VALUES
  ('morning-laughs', 'Morning laughs', '🌅', 1),
  ('patience', 'Patience', '🕊️', 2),
  ('gratitude', 'Gratitude', '💛', 3),
  ('family', 'Family', '🏡', 4),
  ('friends', 'Friends', '🤝', 5),
  ('work-and-school', 'Work and school', '💼', 6),
  ('food', 'Food', '☕', 7),
  ('travel', 'Travel', '🚗', 8),
  ('pets', 'Pets', '🐾', 9),
  ('rainy-days', 'Rainy days', '☔', 10),
  ('encouragement', 'Encouragement', '🌱', 11),
  ('good-night', 'Good night', '🌙', 12);

-- 60 original prayers (see the INSERT INTO prayers statement in the project seed)
-- The full seed with all 60 prayers and the 365-day schedule is applied via the
-- project's database tool. For self-hosting, copy the seed block from the
-- project database panel or request it from your team's shared seed file.
