/*
  # Enhanced Sponsor System with Packages and Outreach

  ## 1. New Tables

  ### `sponsor_categories`
  - `id` (uuid, primary key)
  - `name` (text) - Category name
  - `description` (text)
  - `icon` (text)
  - `created_at` (timestamptz)

  ### `sponsorship_packages`
  - `id` (uuid, primary key)
  - `tier` (text) - 'bronze', 'silver', 'gold', 'platinum'
  - `name` (text)
  - `price_monthly` (numeric)
  - `price_yearly` (numeric)
  - `benefits` (jsonb) - Array of benefits
  - `deliverables` (jsonb) - What sponsor receives
  - `roi_metrics` (jsonb) - Expected ROI data
  - `is_active` (boolean)
  - `display_order` (integer)
  - `created_at` (timestamptz)

  ### `sponsor_inquiries`
  - `id` (uuid, primary key)
  - `athlete_id` (uuid, references profiles)
  - `sponsor_id` (uuid, references sponsor_profiles)
  - `package_id` (uuid, references sponsorship_packages)
  - `message` (text)
  - `status` (text) - 'pending', 'responded', 'meeting_scheduled', 'proposal_sent', 'accepted', 'declined'
  - `follow_up_date` (date)
  - `notes` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `outreach_templates`
  - `id` (uuid, primary key)
  - `name` (text)
  - `template_type` (text) - 'initial', 'follow_up_1', 'follow_up_2', 'thank_you'
  - `subject` (text)
  - `body` (text)
  - `variables` (jsonb) - Available merge fields
  - `created_at` (timestamptz)

  ## 2. Updates to Existing Tables
  - Enhance sponsor_profiles with more marketing data
  - Add tracking fields for outreach campaigns

  ## 3. Security
  - RLS enabled on all tables
  - Athletes can view sponsors and create inquiries
  - Sponsors can manage their own profiles and respond to inquiries

  ## 4. Important Notes
  - Comprehensive sponsorship package system
  - Built-in outreach tracking
  - Template system for consistent communication
  - ROI metrics tracking
*/

-- Create sponsor categories table
CREATE TABLE IF NOT EXISTS sponsor_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  icon text,
  created_at timestamptz DEFAULT now()
);

-- Create sponsorship packages table
CREATE TABLE IF NOT EXISTS sponsorship_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier text NOT NULL,
  name text NOT NULL,
  price_monthly numeric NOT NULL,
  price_yearly numeric,
  benefits jsonb DEFAULT '[]'::jsonb,
  deliverables jsonb DEFAULT '[]'::jsonb,
  roi_metrics jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create sponsor inquiries table
CREATE TABLE IF NOT EXISTS sponsor_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sponsor_id uuid NOT NULL REFERENCES sponsor_profiles(id) ON DELETE CASCADE,
  package_id uuid REFERENCES sponsorship_packages(id),
  message text NOT NULL,
  status text DEFAULT 'pending',
  follow_up_date date,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create outreach templates table
CREATE TABLE IF NOT EXISTS outreach_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  template_type text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  variables jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Update sponsor_profiles with additional fields
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sponsor_profiles' AND column_name = 'category_id') THEN
    ALTER TABLE sponsor_profiles ADD COLUMN category_id uuid REFERENCES sponsor_categories(id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sponsor_profiles' AND column_name = 'marketing_objectives') THEN
    ALTER TABLE sponsor_profiles ADD COLUMN marketing_objectives jsonb DEFAULT '[]'::jsonb;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sponsor_profiles' AND column_name = 'previous_sponsorships') THEN
    ALTER TABLE sponsor_profiles ADD COLUMN previous_sponsorships text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sponsor_profiles' AND column_name = 'decision_maker_name') THEN
    ALTER TABLE sponsor_profiles ADD COLUMN decision_maker_name text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sponsor_profiles' AND column_name = 'decision_maker_email') THEN
    ALTER TABLE sponsor_profiles ADD COLUMN decision_maker_email text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sponsor_profiles' AND column_name = 'preferred_contact_method') THEN
    ALTER TABLE sponsor_profiles ADD COLUMN preferred_contact_method text DEFAULT 'email';
  END IF;
END $$;

-- Enable RLS
ALTER TABLE sponsor_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsorship_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsor_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sponsor_categories
CREATE POLICY "Anyone can view sponsor categories"
  ON sponsor_categories
  FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for sponsorship_packages
CREATE POLICY "Anyone can view active packages"
  ON sponsorship_packages
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- RLS Policies for sponsor_inquiries
CREATE POLICY "Athletes can view own inquiries"
  ON sponsor_inquiries
  FOR SELECT
  TO authenticated
  USING (athlete_id = auth.uid());

CREATE POLICY "Athletes can create inquiries"
  ON sponsor_inquiries
  FOR INSERT
  TO authenticated
  WITH CHECK (athlete_id = auth.uid());

CREATE POLICY "Athletes can update own inquiries"
  ON sponsor_inquiries
  FOR UPDATE
  TO authenticated
  USING (athlete_id = auth.uid())
  WITH CHECK (athlete_id = auth.uid());

CREATE POLICY "Sponsors can view inquiries to them"
  ON sponsor_inquiries
  FOR SELECT
  TO authenticated
  USING (
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Sponsors can update inquiries to them"
  ON sponsor_inquiries
  FOR UPDATE
  TO authenticated
  USING (
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  )
  WITH CHECK (
    sponsor_id IN (SELECT id FROM sponsor_profiles WHERE user_id = auth.uid())
  );

-- RLS Policies for outreach_templates
CREATE POLICY "Anyone can view templates"
  ON outreach_templates
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert sponsor categories
INSERT INTO sponsor_categories (name, description, icon) VALUES
  ('Sports Equipment', 'Athletic gear, training equipment, and apparel manufacturers', 'dumbbell'),
  ('Nutrition & Supplements', 'Sports nutrition, supplements, and health food companies', 'apple'),
  ('Technology', 'Wearables, fitness apps, and sports technology', 'smartphone'),
  ('Healthcare', 'Sports medicine, physiotherapy, and wellness centers', 'heart'),
  ('Financial Services', 'Banks, insurance, and investment firms', 'dollar-sign'),
  ('Energy & Beverages', 'Sports drinks, energy products, and hydration', 'zap'),
  ('Automotive', 'Car manufacturers and mobility services', 'car'),
  ('Retail', 'Sporting goods stores and e-commerce', 'shopping-bag'),
  ('Media & Entertainment', 'Broadcasting, streaming, and content platforms', 'tv'),
  ('Travel & Hospitality', 'Hotels, airlines, and travel services', 'plane'),
  ('Education & Training', 'Coaching programs and educational platforms', 'book'),
  ('Real Estate', 'Gyms, training facilities, and property developers', 'home')
ON CONFLICT (name) DO NOTHING;

-- Insert sponsorship packages
INSERT INTO sponsorship_packages (tier, name, price_monthly, price_yearly, benefits, deliverables, roi_metrics, display_order) VALUES
  (
    'bronze',
    'Bronze Partner',
    500,
    5000,
    '["Logo on athlete profile", "Social media mentions (2/month)", "Access to athlete network", "Event invitation"]'::jsonb,
    '["Profile logo placement", "2 social media posts per month", "Quarterly performance report"]'::jsonb,
    '{"reach": "5,000-10,000", "engagement": "2-3%", "leads": "10-20/month"}'::jsonb,
    1
  ),
  (
    'silver',
    'Silver Partner',
    1500,
    15000,
    '["Premium logo placement", "Social media mentions (4/month)", "Blog feature article", "Event booth space", "Athlete testimonial", "Newsletter feature"]'::jsonb,
    '["Featured profile placement", "4 social media posts per month", "1 blog article", "Monthly performance report", "Direct athlete collaboration"]'::jsonb,
    '{"reach": "15,000-30,000", "engagement": "4-5%", "leads": "30-50/month"}'::jsonb,
    2
  ),
  (
    'gold',
    'Gold Partner',
    3000,
    30000,
    '["Exclusive logo placement", "Social media mentions (8/month)", "Video content creation", "Event title sponsorship", "Product placement in training", "Press release", "Athlete ambassador program"]'::jsonb,
    '["Homepage logo placement", "8 social media posts per month", "2 video features", "Monthly strategy calls", "Detailed analytics dashboard", "Co-branded content"]'::jsonb,
    '{"reach": "50,000-100,000", "engagement": "6-8%", "leads": "100-150/month"}'::jsonb,
    3
  ),
  (
    'platinum',
    'Platinum Partner',
    5000,
    50000,
    '["Exclusive category sponsorship", "Unlimited social media mentions", "Full video production", "Major event title sponsor", "Athlete roster access", "Brand integration in all content", "Executive networking", "Custom activations"]'::jsonb,
    '["Exclusive category rights", "Custom content calendar", "Dedicated account manager", "Weekly reporting", "Full athlete roster collaboration", "Event speaking opportunities"]'::jsonb,
    '{"reach": "100,000+", "engagement": "10%+", "leads": "200+/month"}'::jsonb,
    4
  )
ON CONFLICT DO NOTHING;

-- Insert outreach templates
INSERT INTO outreach_templates (name, template_type, subject, body, variables) VALUES
  (
    'Initial Contact - Athlete to Sponsor',
    'initial',
    'Partnership Opportunity with {athlete_name}',
    'Dear {decision_maker_name},

My name is {athlete_name}, and I am a {athlete_type} athlete specializing in {sports}. I have been following {company_name}''s work in the {industry} space and am impressed by your commitment to {brand_values}.

I am reaching out to explore a potential partnership opportunity. With a following of {follower_count} across social media and participation in {events_count} events annually, I believe we can create meaningful value for {company_name}.

Key highlights:
- {achievement_1}
- {achievement_2}
- {achievement_3}

I would love to schedule a brief call to discuss how we can work together. Are you available for a 15-minute conversation next week?

Best regards,
{athlete_name}
{contact_email}',
    '["athlete_name", "athlete_type", "sports", "decision_maker_name", "company_name", "industry", "brand_values", "follower_count", "events_count", "achievement_1", "achievement_2", "achievement_3", "contact_email"]'::jsonb
  ),
  (
    'Follow-up After No Response',
    'follow_up_1',
    'Following up - Partnership with {athlete_name}',
    'Hi {decision_maker_name},

I wanted to follow up on my previous email regarding a potential partnership between myself and {company_name}.

I understand you''re likely very busy, so I''ll keep this brief. I''ve attached a one-page overview of what a partnership could look like, including:

• Audience demographics and reach
• Previous successful brand collaborations
• Three partnership package options
• Projected ROI based on industry benchmarks

Would you be open to a quick 10-minute call this week or next?

Looking forward to hearing from you.

Best,
{athlete_name}',
    '["athlete_name", "decision_maker_name", "company_name"]'::jsonb
  ),
  (
    'Second Follow-up',
    'follow_up_2',
    'Last follow-up - {company_name} x {athlete_name}',
    'Hi {decision_maker_name},

I wanted to reach out one last time regarding a potential collaboration between {company_name} and myself.

I recognize that timing may not be right, but I wanted to share a recent achievement that might be of interest:
{recent_achievement}

This has resulted in {impact_metric}, and I believe this momentum presents a unique opportunity for {company_name}.

If now isn''t the right time, I completely understand. However, I''d appreciate it if you could point me to the right person or suggest when might be a better time to reconnect.

Thank you for your consideration.

{athlete_name}',
    '["athlete_name", "decision_maker_name", "company_name", "recent_achievement", "impact_metric"]'::jsonb
  ),
  (
    'Thank You After Meeting',
    'thank_you',
    'Thank you for your time - Next steps',
    'Hi {decision_maker_name},

Thank you for taking the time to speak with me today about a potential partnership between {company_name} and myself.

As discussed, here''s a summary of our conversation:
• {discussion_point_1}
• {discussion_point_2}
• {discussion_point_3}

Next steps:
1. {next_step_1}
2. {next_step_2}

I''ll follow up by {follow_up_date} as mentioned. Please don''t hesitate to reach out if you need any additional information.

Looking forward to working together!

Best regards,
{athlete_name}',
    '["athlete_name", "decision_maker_name", "company_name", "discussion_point_1", "discussion_point_2", "discussion_point_3", "next_step_1", "next_step_2", "follow_up_date"]'::jsonb
  )
ON CONFLICT DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS sponsor_inquiries_athlete_id_idx ON sponsor_inquiries(athlete_id);
CREATE INDEX IF NOT EXISTS sponsor_inquiries_sponsor_id_idx ON sponsor_inquiries(sponsor_id);
CREATE INDEX IF NOT EXISTS sponsor_inquiries_status_idx ON sponsor_inquiries(status);
CREATE INDEX IF NOT EXISTS sponsor_profiles_category_id_idx ON sponsor_profiles(category_id);