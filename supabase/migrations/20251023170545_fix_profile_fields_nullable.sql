/*
  # Fix Profile Fields for Global Support

  ## Changes
  - Make canton field nullable (since it's now used for country and not all locations have cantons)
  - Ensure location_country has a default value
  
  ## Notes
  - This allows global users to sign up without issues
  - Canton field is kept for backward compatibility
*/

DO $$
BEGIN
  -- Make canton nullable since we're using it for country now
  ALTER TABLE profiles ALTER COLUMN canton DROP NOT NULL;
  
  -- Make city nullable as well for flexibility
  ALTER TABLE profiles ALTER COLUMN city DROP NOT NULL;
  
  -- Add default for location_country
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'location_country') THEN
    ALTER TABLE profiles ALTER COLUMN location_country SET DEFAULT 'Switzerland';
  END IF;
END $$;
