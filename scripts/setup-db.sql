-- Run this once in your Vercel Postgres dashboard.
-- Storage → your database → Query tab → paste and run.

CREATE TABLE IF NOT EXISTS films (
  id          TEXT        PRIMARY KEY,
  user_id     TEXT        NOT NULL,
  title       TEXT        NOT NULL,
  tags        TEXT        NOT NULL  DEFAULT '[]',
  description TEXT,
  poster      TEXT,
  year        TEXT,
  created_at  TIMESTAMPTZ NOT NULL  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_films_user_id ON films (user_id);
