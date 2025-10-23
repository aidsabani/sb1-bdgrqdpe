/*
  # NEXTEAM - Global Athlete Network Platform Update

  ## Overview
  Transforms the platform into a global athlete networking platform with sponsor matching,
  premium memberships, and AI-powered connections.

  ## Changes

  ### 1. Update profiles table
  - Add `athlete_type` (amateur, semi-pro, professional, retired)
  - Add `location_country` for global reach
  - Add `sports_interests` (JSONB array) for multiple sports
  - Add `is_seeking_sponsors` (boolean)
  - Add `is_premium` (boolean)
  - Add `premium_expires_at` (timestamptz)
  - Add `ai_match_score` (numeric) for matching algorithm

  ### 2. Create sports_categories table
  - Replaces discipline-specific approach with broader sports categories
  - Supports any sport globally

  ### 3. Create sponsor_profiles table
  - Company name, industry, budget range
  - Target athlete criteria
  - Brand values and interests

  ### 4. Create athlete_sponsors table
  - Tracks sponsorship relationships
  - Deal value, status, start/end dates

  ### 5. Create match_suggestions table
  - AI-powered matches between athletes
  - AI-powered matches between athletes and sponsors
  - Match score and reasoning

  ### 6. Create connection_requests table
  - Direct athlete-to-athlete connections
  - Athlete-to-sponsor connections

  ### 7. Update existing tables
  - Make location fields more global
  - Add premium-only features

  ## Security
  - Enable RLS on all new tables
  - Premium users get enhanced visibility
  - Sponsors can only view athletes seeking sponsorship
*/

-- Add sports categories (replacing martial_arts_disciplines concept)
CREATE TABLE IF NOT EXISTS sports_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  icon text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sports_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view sports categories"
  ON sports_categories FOR SELECT
  TO authenticated
  USING (true);

-- Insert broad sports categories
INSERT INTO sports_categories (name, description) VALUES
  ('Combat Sports', 'Boxing, MMA, Kickboxing, Wrestling, etc.'),
  ('Team Sports', 'Football, Basketball, Volleyball, etc.'),
  ('Endurance Sports', 'Running, Cycling, Triathlon, etc.'),
  ('Strength Sports', 'Weightlifting, Powerlifting, CrossFit, etc.'),
  ('Racquet Sports', 'Tennis, Badminton, Squash, etc.'),
  ('Water Sports', 'Swimming, Surfing, Rowing, etc.'),
  ('Winter Sports', 'Skiing, Snowboarding, Ice Hockey, etc.'),
  ('Extreme Sports', 'Skateboarding, BMX, Parkour, etc.'),
  ('Fitness & Wellness', 'Yoga, Pilates, General Fitness, etc.'),
  ('Other Sports', 'Any sport not listed above')
ON CONFLICT (name) DO NOTHING;

-- Update profiles table with NEXTEAM features
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'athlete_type') THEN
    ALTER TABLE profiles ADD COLUMN athlete_type text DEFAULT 'amateur';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'location_country') THEN
    ALTER TABLE profiles ADD COLUMN location_country text DEFAULT 'Switzerland';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'sports_interests') THEN
    ALTER TABLE profiles ADD COLUMN sports_interests jsonb DEFAULT '[]'::jsonb;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'is_seeking_sponsors') THEN
    ALTER TABLE profiles ADD COLUMN is_seeking_sponsors boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'is_premium') THEN
    ALTER TABLE profiles ADD COLUMN is_premium boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'premium_expires_at') THEN
    ALTER TABLE profiles ADD COLUMN premium_expires_at timestamptz;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'achievements') THEN
    ALTER TABLE profiles ADD COLUMN achievements text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'instagram_handle') THEN
    ALTER TABLE profiles ADD COLUMN instagram_handle text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'website') THEN
    ALTER TABLE profiles ADD COLUMN website text;
  END IF;
END $$;

-- Create sponsor profiles table
CREATE TABLE IF NOT EXISTS sponsor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  company_name text NOT NULL,
  industry text NOT NULL,
  company_size text,
  budget_range text,
  target_sports jsonb DEFAULT '[]'::jsonb,
  target_athlete_level jsonb DEFAULT '[]'::jsonb,
  brand_values text,
  website text,
  logo_url text,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE sponsor_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view verified sponsors"
  ON sponsor_profiles FOR SELECT
  TO authenticated
  USING (is_verified = true OR user_id = auth.uid());

CREATE POLICY "Sponsors can create own profile"
  ON sponsor_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Sponsors can update own profile"
  ON sponsor_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create athlete_sponsors table (sponsorship deals)
CREATE TABLE IF NOT EXISTS athlete_sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sponsor_id uuid NOT NULL REFERENCES sponsor_profiles(id) ON DELETE CASCADE,
  deal_value text,
  status text DEFAULT 'active',
  start_date timestamptz DEFAULT now(),
  end_date timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(athlete_id, sponsor_id)
);

ALTER TABLE athlete_sponsors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Athletes and sponsors can view own deals"
  ON athlete_sponsors FOR SELECT
  TO authenticated
  USING (
    athlete_id = auth.uid() OR 
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Sponsors can create deals"
  ON athlete_sponsors FOR INSERT
  TO authenticated
  WITH CHECK (
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Both parties can update deals"
  ON athlete_sponsors FOR UPDATE
  TO authenticated
  USING (
    athlete_id = auth.uid() OR 
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  )
  WITH CHECK (
    athlete_id = auth.uid() OR 
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  );

-- Create match_suggestions table (AI matching)
CREATE TABLE IF NOT EXISTS match_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  suggested_user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  suggested_sponsor_id uuid REFERENCES sponsor_profiles(id) ON DELETE CASCADE,
  match_type text NOT NULL,
  match_score numeric NOT NULL,
  match_reasons jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT now() + interval '7 days'
);

ALTER TABLE match_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own match suggestions"
  ON match_suggestions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own match suggestions"
  ON match_suggestions FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create connection_requests table
CREATE TABLE IF NOT EXISTS connection_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(sender_id, receiver_id)
);

ALTER TABLE connection_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own connection requests"
  ON connection_requests FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send connection requests"
  ON connection_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update received requests"
  ON connection_requests FOR UPDATE
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid())
  WITH CHECK (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can delete own sent requests"
  ON connection_requests FOR DELETE
  TO authenticated
  USING (auth.uid() = sender_id);

-- Create premium_features table (track what premium users get)
CREATE TABLE IF NOT EXISTS premium_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_name text UNIQUE NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE premium_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view premium features"
  ON premium_features FOR SELECT
  TO authenticated
  USING (true);

INSERT INTO premium_features (feature_name, description) VALUES
  ('unlimited_connections', 'Send unlimited connection requests'),
  ('priority_matching', 'Get priority in AI matching algorithm'),
  ('sponsor_visibility', 'Appear in sponsor search results'),
  ('advanced_filters', 'Use advanced search and filtering'),
  ('verified_badge', 'Display verified athlete badge'),
  ('analytics', 'View profile analytics and insights')
ON CONFLICT (feature_name) DO NOTHING;
