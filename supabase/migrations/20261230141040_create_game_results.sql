/*
# Create game_results table for Boxed In daily puzzle

1. New Tables
- `game_results`: one row per completed round of the puzzle.
  - `id` (uuid, primary key, auto-generated)
  - `puzzle_date` (date, not null): the calendar day the round was played.
  - `mode` (text, not null, default 'hidden'): difficulty mode, 'hidden' or 'shift'.
  - `outcome` (text, not null): 'won' or 'lost'.
  - `turns_used` (int, not null): how many of the allowed turns were spent.
  - `score` (int, not null, default 0): light energy generated (echo points).
  - `answer` (text, not null): the secret 6-letter word, revealed after the round.
  - `created_at` (timestamptz, default now()).

2. Security
- RLS enabled on `game_results`.
- No sign-in exists in this app, so policies target `anon, authenticated`.
- The table is intentionally shared/public (anonymous local player stats):
  full CRUD granted with USING/WITH CHECK (true), documented as intentional.
- Grants: SELECT, INSERT, UPDATE, DELETE to anon + authenticated, matching the
  policies, so the Data API can reach every row.

3. Notes
- Single-tenant, no-auth app: no user_id column, no auth.uid() usage.
- The frontend treats write failures as non-fatal (stats are best-effort).
*/

CREATE TABLE IF NOT EXISTS game_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  puzzle_date date NOT NULL DEFAULT CURRENT_DATE,
  mode text NOT NULL DEFAULT 'hidden',
  outcome text NOT NULL CHECK (outcome IN ('won', 'lost')),
  turns_used int NOT NULL DEFAULT 0,
  score int NOT NULL DEFAULT 0,
  answer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_results ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON game_results TO anon, authenticated;

DROP POLICY IF EXISTS "Public read game results" ON game_results;
CREATE POLICY "Public read game results"
ON game_results FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public insert game results" ON game_results;
CREATE POLICY "Public insert game results"
ON game_results FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public update game results" ON game_results;
CREATE POLICY "Public update game results"
ON game_results FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete game results" ON game_results;
CREATE POLICY "Public delete game results"
ON game_results FOR DELETE
TO anon, authenticated
USING (true);

CREATE INDEX IF NOT EXISTS idx_game_results_created_at ON game_results (created_at);
