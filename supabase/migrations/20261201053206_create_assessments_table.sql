/*
# Create assessments table for flood damage reports

1. New Tables
- `assessments` — one row per completed image-analysis run, storing the summary
  the dashboard shows in its history panel:
  - `id` (uuid, primary key, default gen_random_uuid())
  - `region_id` (text, not null) — which of the five Chennai flood zones was assessed
  - `image_count` (integer, not null) — how many satellite/drone images were analyzed
  - `buildings_assessed` (integer, not null) — number of buildings in the report
  - `critical_count` (integer, not null) — buildings flagged critical
  - `avg_damage_percent` (numeric, not null) — mean structural damage
  - `top_priority_score` (integer, not null) — highest emergency priority score in the run
  - `image_names` (text array, not null) — original uploaded file names for the audit trail
  - `status` (text, not null) — 'ai-analyzed' or 'pending-review'
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `assessments`.
- Grant SELECT and INSERT to `anon` and `authenticated` — this is a single-tenant,
  no-sign-in app; every visitor shares the operations log intentionally.
- Four separate policies (SELECT / INSERT) scoped `TO anon, authenticated`; UPDATE
  and DELETE are intentionally omitted so published reports are immutable.
*/

CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id text NOT NULL,
  image_count integer NOT NULL,
  buildings_assessed integer NOT NULL,
  critical_count integer NOT NULL,
  avg_damage_percent numeric NOT NULL,
  top_priority_score integer NOT NULL,
  image_names text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending-review',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON assessments TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view assessments" ON assessments;
CREATE POLICY "Anyone can view assessments"
ON assessments FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can submit assessments" ON assessments;
CREATE POLICY "Anyone can submit assessments"
ON assessments FOR INSERT
TO anon, authenticated
WITH CHECK (true);
