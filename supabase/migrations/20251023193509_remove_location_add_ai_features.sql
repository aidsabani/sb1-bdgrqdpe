/*
  # Remove Location Features and Add AI Capabilities

  ## 1. Changes to Existing Tables
  - Remove location-based columns from profiles
  - Add AI preferences and language settings

  ## 2. New Tables

  ### `user_preferences`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `language` (text) - 'en', 'fr', 'de', 'it', 'es'
  - `ai_assistant_enabled` (boolean)
  - `smart_notifications` (boolean)
  - `voice_input_enabled` (boolean)
  - `theme` (text) - 'light', 'dark', 'auto'
  - `notification_preferences` (jsonb)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `ai_suggestions`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `suggestion_type` (text) - 'connection', 'training', 'event', 'sponsor'
  - `suggestion_data` (jsonb)
  - `confidence_score` (numeric)
  - `status` (text) - 'pending', 'accepted', 'dismissed'
  - `created_at` (timestamptz)

  ### `smart_notifications`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `priority` (text) - 'low', 'medium', 'high', 'urgent'
  - `category` (text)
  - `title` (text)
  - `message` (text)
  - `action_url` (text)
  - `is_read` (boolean)
  - `created_at` (timestamptz)

  ### `user_activity_log`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `activity_type` (text)
  - `activity_data` (jsonb)
  - `created_at` (timestamptz)

  ## 3. Security
  - RLS enabled on all new tables
  - Users can only access their own data

  ## 4. Important Notes
  - Removed city and canton fields (location-based)
  - Added comprehensive AI assistance features
  - Multi-language support system
  - Privacy-focused AI features
*/

-- Remove location-based columns from profiles
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'city') THEN
    ALTER TABLE profiles DROP COLUMN city;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'canton') THEN
    ALTER TABLE profiles DROP COLUMN canton;
  END IF;
END $$;

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  language text DEFAULT 'en',
  ai_assistant_enabled boolean DEFAULT true,
  smart_notifications boolean DEFAULT true,
  voice_input_enabled boolean DEFAULT false,
  theme text DEFAULT 'light',
  notification_preferences jsonb DEFAULT '{"email": true, "push": true, "sms": false}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create ai_suggestions table
CREATE TABLE IF NOT EXISTS ai_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  suggestion_type text NOT NULL,
  suggestion_data jsonb NOT NULL,
  confidence_score numeric DEFAULT 0.5,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create smart_notifications table
CREATE TABLE IF NOT EXISTS smart_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  priority text DEFAULT 'medium',
  category text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  action_url text,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create user_activity_log table
CREATE TABLE IF NOT EXISTS user_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type text NOT NULL,
  activity_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_preferences
CREATE POLICY "Users can view own preferences"
  ON user_preferences
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own preferences"
  ON user_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own preferences"
  ON user_preferences
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for ai_suggestions
CREATE POLICY "Users can view own suggestions"
  ON ai_suggestions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own suggestions"
  ON ai_suggestions
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for smart_notifications
CREATE POLICY "Users can view own notifications"
  ON smart_notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON smart_notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own notifications"
  ON smart_notifications
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for user_activity_log
CREATE POLICY "Users can view own activity"
  ON user_activity_log
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes
CREATE INDEX IF NOT EXISTS user_preferences_user_id_idx ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS ai_suggestions_user_id_idx ON ai_suggestions(user_id);
CREATE INDEX IF NOT EXISTS ai_suggestions_status_idx ON ai_suggestions(status);
CREATE INDEX IF NOT EXISTS smart_notifications_user_id_idx ON smart_notifications(user_id);
CREATE INDEX IF NOT EXISTS smart_notifications_priority_idx ON smart_notifications(priority);
CREATE INDEX IF NOT EXISTS smart_notifications_is_read_idx ON smart_notifications(is_read);
CREATE INDEX IF NOT EXISTS user_activity_log_user_id_idx ON user_activity_log(user_id);
CREATE INDEX IF NOT EXISTS user_activity_log_created_at_idx ON user_activity_log(created_at DESC);