-- Run this in your Supabase SQL Editor to set up the database.

CREATE TABLE IF NOT EXISTS films (
  id          TEXT        PRIMARY KEY,
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  tags        TEXT        NOT NULL DEFAULT '[]',
  description TEXT,
  poster      TEXT,
  year        TEXT,
  rating      INTEGER     CHECK (rating BETWEEN 1 AND 5),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE films ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_films" ON films
  FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow magic-link sign-in (enabled by default in Supabase — no extra SQL needed).
-- In Supabase dashboard → Authentication → Providers → Email, make sure
-- "Enable Email OTP" and "Confirm email" are set to your preference.
