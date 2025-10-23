export type EventType = 'sparring' | 'amateur_fight' | 'professional_bout' | 'tournament';

export type EventStatus = 'draft' | 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';

export type RegistrationStatus = 'pending' | 'approved' | 'waitlisted' | 'cancelled' | 'checked_in';

export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'waived';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type FightingStance = 'orthodox' | 'southpaw' | 'switch';

export type TrainingFrequency = 'daily' | 'weekly' | 'occasional';

export type ResultType = 'ko' | 'tko' | 'submission' | 'decision' | 'draw' | 'no_contest';

export interface WeightClass {
  min: number;
  max: number;
  unit: 'kg' | 'lbs';
  name?: string;
}

export interface GymVenue {
  id: string;
  name: string;
  capacity: number;
  equipment_available: string[];
  created_at: string;
}

export interface MedicalClearance {
  id: string;
  user_id: string;
  clearance_date: string;
  expiry_date: string;
  doctor_name: string;
  certificate_url?: string;
  is_valid: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface InsuranceRecord {
  id: string;
  user_id: string;
  provider: string;
  policy_number: string;
  expiry_date: string;
  coverage_amount?: number;
  is_verified: boolean;
  document_url?: string;
  created_at: string;
  updated_at: string;
}

export interface LiabilityWaiver {
  id: string;
  user_id: string;
  waiver_type: 'sparring' | 'competition' | 'general';
  signed_at: string;
  ip_address?: string;
  is_valid: boolean;
  waiver_text: string;
  digital_signature?: string;
  created_at: string;
}

export interface Event {
  id: string;
  created_by: string;
  event_type: EventType;
  title: string;
  description?: string;
  event_date: string;
  duration_minutes: number;
  venue_id?: string;
  skill_level: SkillLevel[];
  weight_classes: WeightClass[];
  required_equipment: string[];
  max_participants: number;
  entry_fee: number;
  status: EventStatus;
  requires_medical: boolean;
  requires_insurance: boolean;
  requires_waiver: boolean;
  referee_id?: string;
  rules?: string;
  prize_details?: string;
  created_at: string;
  updated_at: string;
  venue?: GymVenue;
  current_participants?: number;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  registration_status: RegistrationStatus;
  weight_at_registration?: number;
  selected_weight_class?: string;
  medical_clearance_id?: string;
  insurance_id?: string;
  waiver_id?: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  payment_status: PaymentStatus;
  payment_id?: string;
  matched_opponent_id?: string;
  match_confirmed: boolean;
  notes?: string;
  registered_at: string;
  updated_at: string;
  event?: Event;
  medical_clearance?: MedicalClearance;
  insurance?: InsuranceRecord;
  waiver?: LiabilityWaiver;
}

export interface FighterProfileExtended {
  id: string;
  fight_record_wins: number;
  fight_record_losses: number;
  fight_record_draws: number;
  sparring_sessions_completed: number;
  current_weight?: number;
  height?: number;
  reach?: number;
  preferred_weight_class?: string;
  fighting_stance?: FightingStance;
  years_experience: number;
  belt_rank?: string;
  specialties: string[];
  training_frequency: TrainingFrequency;
  available_for_sparring: boolean;
  is_event_organizer: boolean;
  injuries?: string;
  updated_at: string;
}

export interface MatchHistory {
  id: string;
  event_id: string;
  fighter1_id: string;
  fighter2_id: string;
  winner_id?: string;
  result_type?: ResultType;
  duration_seconds?: number;
  notes?: string;
  video_url?: string;
  completed_at: string;
  created_at: string;
  event?: Event;
}

export interface CreateEventFormData {
  event_type: EventType;
  title: string;
  description: string;
  event_date: string;
  duration_minutes: number;
  venue_id?: string;
  skill_level: SkillLevel[];
  weight_classes: WeightClass[];
  required_equipment: string[];
  max_participants: number;
  entry_fee: number;
  requires_medical: boolean;
  requires_insurance: boolean;
  requires_waiver: boolean;
  rules: string;
  prize_details: string;
}

export interface RegisterForEventFormData {
  weight_at_registration: number;
  selected_weight_class: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
}
