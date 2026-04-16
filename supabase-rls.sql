-- Supabase RLS Policies for kv_store table
-- Run this SQL in the Supabase SQL Editor (Dashboard → SQL Editor)

-- 1. Enable Row Level Security
ALTER TABLE kv_store ENABLE ROW LEVEL SECURITY;

-- 2. Users can only SELECT their own rows
CREATE POLICY "Users can read own data"
  ON kv_store FOR SELECT
  USING (auth.uid() = user_id);

-- 3. Users can only INSERT their own rows
CREATE POLICY "Users can insert own data"
  ON kv_store FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 4. Users can only UPDATE their own rows
CREATE POLICY "Users can update own data"
  ON kv_store FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. Users can only DELETE their own rows
CREATE POLICY "Users can delete own data"
  ON kv_store FOR DELETE
  USING (auth.uid() = user_id);
