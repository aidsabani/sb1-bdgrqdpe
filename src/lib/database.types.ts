export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          avatar_url: string | null
          bio: string | null
          phone: string | null
          canton: string
          city: string
          language: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          avatar_url?: string | null
          bio?: string | null
          phone?: string | null
          canton: string
          city: string
          language?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          avatar_url?: string | null
          bio?: string | null
          phone?: string | null
          canton?: string
          city?: string
          language?: string
          created_at?: string
          updated_at?: string
        }
      }
      martial_arts_disciplines: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          created_at?: string
        }
      }
      fighter_profiles: {
        Row: {
          id: string
          user_id: string
          discipline_id: string
          skill_level: string
          weight_kg: number | null
          height_cm: number | null
          experience_years: number
          wins: number
          losses: number
          draws: number
          is_available: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          discipline_id: string
          skill_level: string
          weight_kg?: number | null
          height_cm?: number | null
          experience_years?: number
          wins?: number
          losses?: number
          draws?: number
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          discipline_id?: string
          skill_level?: string
          weight_kg?: number | null
          height_cm?: number | null
          experience_years?: number
          wins?: number
          losses?: number
          draws?: number
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      gyms: {
        Row: {
          id: string
          name: string
          address: string
          city: string
          canton: string
          postal_code: string
          phone: string | null
          email: string | null
          website: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          address: string
          city: string
          canton: string
          postal_code: string
          phone?: string | null
          email?: string | null
          website?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string
          city?: string
          canton?: string
          postal_code?: string
          phone?: string | null
          email?: string | null
          website?: string | null
          created_at?: string
        }
      }
      sparring_sessions: {
        Row: {
          id: string
          organizer_id: string
          discipline_id: string
          gym_id: string | null
          title: string
          description: string | null
          session_date: string
          duration_minutes: number
          skill_level: string
          max_participants: number
          location_address: string | null
          city: string
          canton: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organizer_id: string
          discipline_id: string
          gym_id?: string | null
          title: string
          description?: string | null
          session_date: string
          duration_minutes?: number
          skill_level?: string
          max_participants?: number
          location_address?: string | null
          city: string
          canton: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organizer_id?: string
          discipline_id?: string
          gym_id?: string | null
          title?: string
          description?: string | null
          session_date?: string
          duration_minutes?: number
          skill_level?: string
          max_participants?: number
          location_address?: string | null
          city?: string
          canton?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      session_participants: {
        Row: {
          id: string
          session_id: string
          user_id: string
          status: string
          joined_at: string
        }
        Insert: {
          id?: string
          session_id: string
          user_id: string
          status?: string
          joined_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          status?: string
          joined_at?: string
        }
      }
      fight_requests: {
        Row: {
          id: string
          challenger_id: string
          opponent_id: string | null
          discipline_id: string
          weight_class: string | null
          preferred_date: string | null
          location_preference: string
          message: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          challenger_id: string
          opponent_id?: string | null
          discipline_id: string
          weight_class?: string | null
          preferred_date?: string | null
          location_preference: string
          message?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          challenger_id?: string
          opponent_id?: string | null
          discipline_id?: string
          weight_class?: string | null
          preferred_date?: string | null
          location_preference?: string
          message?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
