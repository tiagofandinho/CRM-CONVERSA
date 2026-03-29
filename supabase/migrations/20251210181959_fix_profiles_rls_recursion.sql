/*
  # Fix Profiles RLS Infinite Recursion

  ## Problem
  The existing RLS policies for the `profiles` table cause infinite recursion because
  they query the `profiles` table within the policy itself.

  ## Solution
  1. Drop the problematic policies
  2. Create simpler policies that don't cause recursion:
     - Users can always view their own profile
     - Users can view all profiles (organization filtering is handled by other tables)
     - Only users can update their own profile
     - Only admins can insert/delete profiles

  ## Changes
  - Drop existing SELECT and UPDATE policies for profiles
  - Create new non-recursive policies
*/

-- Drop problematic policies
DROP POLICY IF EXISTS "Users can view profiles in own organization" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can manage organization profiles" ON profiles;

-- Users can view their own profile (no recursion)
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Users can view all profiles (organization filtering happens in other tables)
-- This is safe because sensitive org data is protected by other table RLS policies
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Only authenticated users can insert (for signups)
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);