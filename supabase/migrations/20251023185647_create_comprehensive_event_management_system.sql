/*
  # Comprehensive Event Management System for Combat Sports

  ## 1. New Tables

  ### `gym_venues`
  - `id` (uuid, primary key)
  - `name` (text) - Ring/area name
  - `capacity` (integer) - Max participants
  - `equipment_available` (text array) - Available equipment
  - `created_at` (timestamptz)

  ### `medical_clearances`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles) - Fighter
  - `clearance_date` (date) - Date of medical exam
  - `expiry_date` (date) - When clearance expires
  - `doctor_name` (text)
  - `certificate_url` (text) - Document storage URL
  - `is_valid` (boolean) - Current validity status
  - `notes` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `insurance_records`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `provider` (text) - Insurance company
  - `policy_number` (text)
  - `expiry_date` (date)
  - `coverage_amount` (numeric)
  - `is_verified` (boolean)
  - `document_url` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `liability_waivers`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `waiver_type` (text) - 'sparring', 'competition', 'general'
  - `signed_at` (timestamptz)
  - `ip_address` (text)
  - `is_valid` (boolean)
  - `waiver_text` (text) - Full waiver content
  - `digital_signature` (text)
  - `created_at` (timestamptz)

  ### `events`
  - `id` (uuid, primary key)
  - `created_by` (uuid, references profiles) - Gym owner/admin
  - `event_type` (text) - 'sparring', 'amateur_fight', 'professional_bout', 'tournament'
  - `title` (text)
  - `description` (text)
  - `event_date` (timestamptz)
  - `duration_minutes` (integer)
  - `venue_id` (uuid, references gym_venues)
  - `skill_level` (text array) - ['beginner', 'intermediate', 'advanced']
  - `weight_classes` (jsonb) - [{min: 50, max: 55, unit: 'kg'}, ...]
  - `required_equipment` (text array)
  - `max_participants` (integer)
  - `entry_fee` (numeric)
  - `status` (text) - 'draft', 'open', 'full', 'in_progress', 'completed', 'cancelled'
  - `requires_medical` (boolean)
  - `requires_insurance` (boolean)
  - `requires_waiver` (boolean)
  - `referee_id` (uuid, references profiles, nullable)
  - `rules` (text)
  - `prize_details` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `event_registrations`
  - `id` (uuid, primary key)
  - `event_id` (uuid, references events)
  - `user_id` (uuid, references profiles)
  - `registration_status` (text) - 'pending', 'approved', 'waitlisted', 'cancelled', 'checked_in'
  - `weight_at_registration` (numeric)
  - `selected_weight_class` (text)
  - `medical_clearance_id` (uuid, references medical_clearances, nullable)
  - `insurance_id` (uuid, references insurance_records, nullable)
  - `waiver_id` (uuid, references liability_waivers, nullable)
  - `emergency_contact_name` (text)
  - `emergency_contact_phone` (text)
  - `payment_status` (text) - 'pending', 'paid', 'refunded', 'waived'
  - `payment_id` (text, nullable)
  - `matched_opponent_id` (uuid, references profiles, nullable)
  - `match_confirmed` (boolean)
  - `notes` (text)
  - `registered_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `fighter_profiles_extended`
  - `id` (uuid, primary key, references profiles)
  - `fight_record_wins` (integer, default 0)
  - `fight_record_losses` (integer, default 0)
  - `fight_record_draws` (integer, default 0)
  - `sparring_sessions_completed` (integer, default 0)
  - `current_weight` (numeric)
  - `height` (numeric)
  - `reach` (numeric)
  - `preferred_weight_class` (text)
  - `fighting_stance` (text) - 'orthodox', 'southpaw', 'switch'
  - `years_experience` (numeric)
  - `belt_rank` (text)
  - `specialties` (text array) - ['striking', 'grappling', 'wrestling', etc.]
  - `training_frequency` (text) - 'daily', 'weekly', 'occasional'
  - `available_for_sparring` (boolean, default true)
  - `is_event_organizer` (boolean, default false) - Can create events
  - `injuries` (text)
  - `updated_at` (timestamptz)

  ### `match_history`
  - `id` (uuid, primary key)
  - `event_id` (uuid, references events)
  - `fighter1_id` (uuid, references profiles)
  - `fighter2_id` (uuid, references profiles)
  - `winner_id` (uuid, references profiles, nullable)
  - `result_type` (text) - 'ko', 'tko', 'submission', 'decision', 'draw', 'no_contest'
  - `duration_seconds` (integer)
  - `notes` (text)
  - `video_url` (text, nullable)
  - `completed_at` (timestamptz)
  - `created_at` (timestamptz)

  ## 2. Security (Row Level Security)
  - All tables have RLS enabled
  - Users can view their own records
  - Event organizers can manage events and view all registrations
  - Public can view open events
  - Medical and insurance records are private to the user

  ## 3. Indexes
  - Event dates, status, and type for efficient queries
  - User registrations for quick lookups
  - Medical clearance expiry dates
  - Insurance expiry dates

  ## 4. Important Notes
  - Weight classes stored as JSONB for flexibility
  - Automatic matching algorithm will be implemented in application layer
  - Payment processing integration ready (payment_id field)
  - All safety compliance records linked to registrations
  - Comprehensive audit trail with timestamps
  - is_event_organizer flag determines who can create events
*/

-- Create gym venues table
CREATE TABLE IF NOT EXISTS gym_venues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  capacity integer DEFAULT 20,
  equipment_available text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now()
);

-- Create medical clearances table
CREATE TABLE IF NOT EXISTS medical_clearances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  clearance_date date NOT NULL,
  expiry_date date NOT NULL,
  doctor_name text NOT NULL,
  certificate_url text,
  is_valid boolean DEFAULT true,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create insurance records table
CREATE TABLE IF NOT EXISTS insurance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider text NOT NULL,
  policy_number text NOT NULL,
  expiry_date date NOT NULL,
  coverage_amount numeric,
  is_verified boolean DEFAULT false,
  document_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create liability waivers table
CREATE TABLE IF NOT EXISTS liability_waivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  waiver_type text NOT NULL,
  signed_at timestamptz DEFAULT now(),
  ip_address text,
  is_valid boolean DEFAULT true,
  waiver_text text NOT NULL,
  digital_signature text,
  created_at timestamptz DEFAULT now()
);

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL REFERENCES profiles(id),
  event_type text NOT NULL,
  title text NOT NULL,
  description text,
  event_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 120,
  venue_id uuid REFERENCES gym_venues(id),
  skill_level text[] DEFAULT ARRAY['beginner']::text[],
  weight_classes jsonb DEFAULT '[]'::jsonb,
  required_equipment text[] DEFAULT ARRAY[]::text[],
  max_participants integer DEFAULT 20,
  entry_fee numeric DEFAULT 0,
  status text DEFAULT 'draft',
  requires_medical boolean DEFAULT true,
  requires_insurance boolean DEFAULT true,
  requires_waiver boolean DEFAULT true,
  referee_id uuid REFERENCES profiles(id),
  rules text,
  prize_details text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create event registrations table
CREATE TABLE IF NOT EXISTS event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  registration_status text DEFAULT 'pending',
  weight_at_registration numeric,
  selected_weight_class text,
  medical_clearance_id uuid REFERENCES medical_clearances(id),
  insurance_id uuid REFERENCES insurance_records(id),
  waiver_id uuid REFERENCES liability_waivers(id),
  emergency_contact_name text NOT NULL,
  emergency_contact_phone text NOT NULL,
  payment_status text DEFAULT 'pending',
  payment_id text,
  matched_opponent_id uuid REFERENCES profiles(id),
  match_confirmed boolean DEFAULT false,
  notes text,
  registered_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Create extended fighter profiles table
CREATE TABLE IF NOT EXISTS fighter_profiles_extended (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  fight_record_wins integer DEFAULT 0,
  fight_record_losses integer DEFAULT 0,
  fight_record_draws integer DEFAULT 0,
  sparring_sessions_completed integer DEFAULT 0,
  current_weight numeric,
  height numeric,
  reach numeric,
  preferred_weight_class text,
  fighting_stance text,
  years_experience numeric DEFAULT 0,
  belt_rank text,
  specialties text[] DEFAULT ARRAY[]::text[],
  training_frequency text DEFAULT 'weekly',
  available_for_sparring boolean DEFAULT true,
  is_event_organizer boolean DEFAULT false,
  injuries text,
  updated_at timestamptz DEFAULT now()
);

-- Create match history table
CREATE TABLE IF NOT EXISTS match_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  fighter1_id uuid NOT NULL REFERENCES profiles(id),
  fighter2_id uuid NOT NULL REFERENCES profiles(id),
  winner_id uuid REFERENCES profiles(id),
  result_type text,
  duration_seconds integer,
  notes text,
  video_url text,
  completed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE gym_venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_clearances ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE liability_waivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE fighter_profiles_extended ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gym_venues (public read, organizers write)
CREATE POLICY "Anyone can view gym venues"
  ON gym_venues
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Event organizers can manage gym venues"
  ON gym_venues
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM fighter_profiles_extended
    WHERE fighter_profiles_extended.id = auth.uid()
    AND fighter_profiles_extended.is_event_organizer = true
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM fighter_profiles_extended
    WHERE fighter_profiles_extended.id = auth.uid()
    AND fighter_profiles_extended.is_event_organizer = true
  ));

-- RLS Policies for medical_clearances
CREATE POLICY "Users can view own medical clearances"
  ON medical_clearances
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own medical clearances"
  ON medical_clearances
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own medical clearances"
  ON medical_clearances
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for insurance_records
CREATE POLICY "Users can view own insurance records"
  ON insurance_records
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own insurance records"
  ON insurance_records
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own insurance records"
  ON insurance_records
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for liability_waivers
CREATE POLICY "Users can view own waivers"
  ON liability_waivers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can sign waivers"
  ON liability_waivers
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for events
CREATE POLICY "Anyone can view open events"
  ON events
  FOR SELECT
  TO authenticated
  USING (status IN ('open', 'full', 'in_progress', 'completed'));

CREATE POLICY "Event creators can view own events"
  ON events
  FOR SELECT
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Event organizers can create events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM fighter_profiles_extended
      WHERE fighter_profiles_extended.id = auth.uid()
      AND fighter_profiles_extended.is_event_organizer = true
    )
  );

CREATE POLICY "Event creators can manage their events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Event creators can delete their events"
  ON events
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- RLS Policies for event_registrations
CREATE POLICY "Users can view own registrations"
  ON event_registrations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own registrations"
  ON event_registrations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own registrations"
  ON event_registrations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Event creators can view all registrations for their events"
  ON event_registrations
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM events
    WHERE events.id = event_registrations.event_id
    AND events.created_by = auth.uid()
  ));

CREATE POLICY "Event creators can update registrations for their events"
  ON event_registrations
  FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM events
    WHERE events.id = event_registrations.event_id
    AND events.created_by = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM events
    WHERE events.id = event_registrations.event_id
    AND events.created_by = auth.uid()
  ));

-- RLS Policies for fighter_profiles_extended
CREATE POLICY "Users can view own fighter profile"
  ON fighter_profiles_extended
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can create own fighter profile"
  ON fighter_profiles_extended
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own fighter profile"
  ON fighter_profiles_extended
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Public can view fighter profiles for matching"
  ON fighter_profiles_extended
  FOR SELECT
  TO authenticated
  USING (available_for_sparring = true);

-- RLS Policies for match_history
CREATE POLICY "Fighters can view own match history"
  ON match_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = fighter1_id OR auth.uid() = fighter2_id);

CREATE POLICY "Anyone can view completed matches"
  ON match_history
  FOR SELECT
  TO authenticated
  USING (completed_at IS NOT NULL);

CREATE POLICY "Event creators can create match records"
  ON match_history
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM events
    WHERE events.id = match_history.event_id
    AND events.created_by = auth.uid()
  ));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS medical_clearances_user_id_idx ON medical_clearances(user_id);
CREATE INDEX IF NOT EXISTS medical_clearances_expiry_idx ON medical_clearances(expiry_date);
CREATE INDEX IF NOT EXISTS insurance_records_user_id_idx ON insurance_records(user_id);
CREATE INDEX IF NOT EXISTS insurance_records_expiry_idx ON insurance_records(expiry_date);
CREATE INDEX IF NOT EXISTS liability_waivers_user_id_idx ON liability_waivers(user_id);
CREATE INDEX IF NOT EXISTS events_date_idx ON events(event_date);
CREATE INDEX IF NOT EXISTS events_status_idx ON events(status);
CREATE INDEX IF NOT EXISTS events_type_idx ON events(event_type);
CREATE INDEX IF NOT EXISTS event_registrations_event_id_idx ON event_registrations(event_id);
CREATE INDEX IF NOT EXISTS event_registrations_user_id_idx ON event_registrations(user_id);
CREATE INDEX IF NOT EXISTS event_registrations_status_idx ON event_registrations(registration_status);
CREATE INDEX IF NOT EXISTS match_history_event_id_idx ON match_history(event_id);
CREATE INDEX IF NOT EXISTS match_history_fighter1_idx ON match_history(fighter1_id);
CREATE INDEX IF NOT EXISTS match_history_fighter2_idx ON match_history(fighter2_id);