/*
  # Create projects table

  1. New Tables
    - `projects`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `date` (date)
      - `json_url` (text)
      - `created_at` (timestamp)
  2. Security
    - Enable RLS on `projects` table
    - Add policies for authenticated and anonymous users
*/

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  date date NOT NULL,
  json_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous read access"
  ON projects
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow authenticated users full access"
  ON projects
  TO authenticated
  USING (true)
  WITH CHECK (true);