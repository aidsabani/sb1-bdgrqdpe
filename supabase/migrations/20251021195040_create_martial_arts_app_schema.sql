/*
  # Martial Arts Sparring App Schema for Switzerland

  ## Overview
  Complete database schema for a martial arts sparring and fight management platform
  tailored for Switzerland, supporting multiple languages and disciplines.

  ## New Tables

  ### 1. `profiles`
  User profiles linked to auth.users
  - `id` (uuid, primary key, references auth.users)
  - `email` (text)
  - `full_name` (text)
  - `avatar_url` (text, optional)
  - `bio` (text, optional)
  - `phone` (text, optional)
  - `canton` (text) - Swiss canton (e.g., Zurich, Geneva, Bern)
  - `city` (text)
  - `language` (text) - preferred language (de, fr, it, en)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `martial_arts_disciplines`
  Different martial arts disciplines
  - `id` (uuid, primary key)
  - `name` (text) - e.g., Boxing, Muay Thai, BJJ, Judo, Karate, MMA
  - `description` (text)
  - `created_at` (timestamptz)

  ### 3. `fighter_profiles`
  Detailed fighter information
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `discipline_id` (uuid, references martial_arts_disciplines)
  - `skill_level` (text) - beginner, intermediate, advanced, professional
  - `weight_kg` (numeric)
  - `height_cm` (integer)
  - `experience_years` (integer)
  - `wins` (integer, default 0)
  - `losses` (integer, default 0)
  - `draws` (integer, default 0)
  - `is_available` (boolean, default true)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `gyms`
  Training facilities in Switzerland
  - `id` (uuid, primary key)
  - `name` (text)
  - `address` (text)
  - `city` (text)
  - `canton` (text)
  - `postal_code` (text)
  - `phone` (text, optional)
  - `email` (text, optional)
  - `website` (text, optional)
  - `created_at` (timestamptz)

  ### 5. `sparring_sessions`
  Scheduled sparring sessions
  - `id` (uuid, primary key)
  - `organizer_id` (uuid, references profiles)
  - `discipline_id` (uuid, references martial_arts_disciplines)
  - `gym_id` (uuid, references gyms, optional)
  - `title` (text)
  - `description` (text, optional)
  - `session_date` (timestamptz)
  - `duration_minutes` (integer)
  - `skill_level` (text) - any, beginner, intermediate, advanced
  - `max_participants` (integer)
  - `location_address` (text, optional)
  - `city` (text)
  - `canton` (text)
  - `status` (text) - scheduled, completed, cancelled
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 6. `session_participants`
  Track who's joining sparring sessions
  - `id` (uuid, primary key)
  - `session_id` (uuid, references sparring_sessions)
  - `user_id` (uuid, references profiles)
  - `status` (text) - pending, confirmed, declined
  - `joined_at` (timestamptz)

  ### 7. `fight_requests`
  Matchmaking and fight requests
  - `id` (uuid, primary key)
  - `challenger_id` (uuid, references profiles)
  - `opponent_id` (uuid, references profiles, optional)
  - `discipline_id` (uuid, references martial_arts_disciplines)
  - `weight_class` (text, optional)
  - `preferred_date` (timestamptz, optional)
  - `location_preference` (text) - canton or city
  - `message` (text, optional)
  - `status` (text) - open, accepted, declined, completed
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can read their own profiles and public fighter profiles
  - Users can create and manage their own sparring sessions
  - Users can join available sparring sessions
  - Users can create and respond to fight requests
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  bio text,
  phone text,
  canton text NOT NULL,
  city text NOT NULL,
  language text DEFAULT 'en',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create martial arts disciplines table
CREATE TABLE IF NOT EXISTS martial_arts_disciplines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE martial_arts_disciplines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view disciplines"
  ON martial_arts_disciplines FOR SELECT
  TO authenticated
  USING (true);

-- Create fighter profiles table
CREATE TABLE IF NOT EXISTS fighter_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  discipline_id uuid NOT NULL REFERENCES martial_arts_disciplines(id),
  skill_level text NOT NULL,
  weight_kg numeric,
  height_cm integer,
  experience_years integer DEFAULT 0,
  wins integer DEFAULT 0,
  losses integer DEFAULT 0,
  draws integer DEFAULT 0,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, discipline_id)
);

ALTER TABLE fighter_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view fighter profiles"
  ON fighter_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create own fighter profile"
  ON fighter_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own fighter profile"
  ON fighter_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own fighter profile"
  ON fighter_profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create gyms table
CREATE TABLE IF NOT EXISTS gyms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  canton text NOT NULL,
  postal_code text NOT NULL,
  phone text,
  email text,
  website text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gyms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view gyms"
  ON gyms FOR SELECT
  TO authenticated
  USING (true);

-- Create sparring sessions table
CREATE TABLE IF NOT EXISTS sparring_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  discipline_id uuid NOT NULL REFERENCES martial_arts_disciplines(id),
  gym_id uuid REFERENCES gyms(id),
  title text NOT NULL,
  description text,
  session_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 60,
  skill_level text DEFAULT 'any',
  max_participants integer DEFAULT 10,
  location_address text,
  city text NOT NULL,
  canton text NOT NULL,
  status text DEFAULT 'scheduled',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE sparring_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scheduled sessions"
  ON sparring_sessions FOR SELECT
  TO authenticated
  USING (status = 'scheduled' OR organizer_id = auth.uid());

CREATE POLICY "Users can create sparring sessions"
  ON sparring_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Organizers can update own sessions"
  ON sparring_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = organizer_id)
  WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Organizers can delete own sessions"
  ON sparring_sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = organizer_id);

-- Create session participants table
CREATE TABLE IF NOT EXISTS session_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sparring_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'confirmed',
  joined_at timestamptz DEFAULT now(),
  UNIQUE(session_id, user_id)
);

ALTER TABLE session_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view session participants"
  ON session_participants FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can join sessions"
  ON session_participants FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own participation"
  ON session_participants FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave sessions"
  ON session_participants FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create fight requests table
CREATE TABLE IF NOT EXISTS fight_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  opponent_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  discipline_id uuid NOT NULL REFERENCES martial_arts_disciplines(id),
  weight_class text,
  preferred_date timestamptz,
  location_preference text NOT NULL,
  message text,
  status text DEFAULT 'open',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE fight_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view relevant fight requests"
  ON fight_requests FOR SELECT
  TO authenticated
  USING (
    challenger_id = auth.uid() OR 
    opponent_id = auth.uid() OR 
    (status = 'open' AND opponent_id IS NULL)
  );

CREATE POLICY "Users can create fight requests"
  ON fight_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = challenger_id);

CREATE POLICY "Users can update own or received requests"
  ON fight_requests FOR UPDATE
  TO authenticated
  USING (challenger_id = auth.uid() OR opponent_id = auth.uid())
  WITH CHECK (challenger_id = auth.uid() OR opponent_id = auth.uid());

CREATE POLICY "Users can delete own requests"
  ON fight_requests FOR DELETE
  TO authenticated
  USING (auth.uid() = challenger_id);

-- Insert default martial arts disciplines
INSERT INTO martial_arts_disciplines (name, description) VALUES
  ('Boxing', 'The sweet science of punching'),
  ('Muay Thai', 'The art of 8 limbs'),
  ('Brazilian Jiu-Jitsu', 'The gentle art of grappling'),
  ('Judo', 'The way of gentleness'),
  ('Karate', 'The way of the empty hand'),
  ('MMA', 'Mixed Martial Arts'),
  ('Wrestling', 'Olympic and freestyle wrestling'),
  ('Kickboxing', 'Stand-up striking combat sport'),
  ('Taekwondo', 'The way of foot and fist')
ON CONFLICT (name) DO NOTHING;