import { createClient } from "@supabase/supabase-js"

// Check if environment variables are available
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Log environment variables for debugging (remove in production)
console.log("Environment check:")
console.log("- NEXT_PUBLIC_SUPABASE_URL:", supabaseUrl ? "✓ Set" : "✗ Missing")
console.log("- SUPABASE_SERVICE_ROLE_KEY:", supabaseServiceKey ? "✓ Set" : "✗ Missing")
console.log("- NEXT_PUBLIC_SUPABASE_ANON_KEY:", supabaseAnonKey ? "✓ Set" : "✗ Missing")

// Create clients only if ALL required environment variables are available
let supabaseAdmin: any = null
let supabase: any = null

try {
  if (supabaseUrl && supabaseServiceKey) {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)
    console.log("✓ Supabase admin client created successfully")
  } else {
    console.log("✗ Supabase admin client not created - missing environment variables")
  }

  if (supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey)
    console.log("✓ Supabase client created successfully")
  } else {
    console.log("✗ Supabase client not created - missing environment variables")
  }
} catch (error) {
  console.error("Error creating Supabase clients:", error)
  supabaseAdmin = null
  supabase = null
}

export { supabaseAdmin, supabase }

// Helper function to check if Supabase is properly configured
export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseServiceKey && supabaseAnonKey)
}

// Helper function to check if database is properly set up
export async function isDatabaseReady(): Promise<boolean> {
  if (!supabaseAdmin) {
    console.log("Supabase admin client not available")
    return false
  }

  try {
    // Try to query the houses table to see if it exists
    const { error } = await supabaseAdmin.from("houses").select("id").limit(1)
    if (error) {
      console.log("Database not ready:", error.message)
      return false
    }
    console.log("Database is ready")
    return true
  } catch (err) {
    console.log("Database check failed:", err)
    return false
  }
}

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          first_name: string | null
          last_name: string | null
          has_completed_onboarding: boolean
          preferences: any | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          first_name?: string | null
          last_name?: string | null
          has_completed_onboarding?: boolean
          preferences?: any | null
        }
        Update: {
          id?: string
          email?: string
          first_name?: string | null
          last_name?: string | null
          has_completed_onboarding?: boolean
          preferences?: any | null
          updated_at?: string
        }
      }
      houses: {
        Row: {
          id: number
          title: string
          description: string | null
          price: number
          size: number
          bedrooms: number | null
          bathrooms: number | null
          location_address: string
          location_city: string
          location_state: string
          location_zip: string | null
          latitude: number | null
          longitude: number | null
          image_urls: string[]
          tags: string[]
          created_at: string
          updated_at: string
          is_active: boolean
        }
        Insert: {
          title: string
          description?: string | null
          price: number
          size: number
          bedrooms?: number | null
          bathrooms?: number | null
          location_address: string
          location_city: string
          location_state: string
          location_zip?: string | null
          latitude?: number | null
          longitude?: number | null
          image_urls?: string[]
          tags?: string[]
          is_active?: boolean
        }
        Update: {
          title?: string
          description?: string | null
          price?: number
          size?: number
          bedrooms?: number | null
          bathrooms?: number | null
          location_address?: string
          location_city?: string
          location_state?: string
          location_zip?: string | null
          latitude?: number | null
          longitude?: number | null
          image_urls?: string[]
          tags?: string[]
          updated_at?: string
          is_active?: boolean
        }
      }
      user_interactions: {
        Row: {
          id: number
          user_id: string
          house_id: number
          interaction_type: string
          created_at: string
        }
        Insert: {
          user_id: string
          house_id: number
          interaction_type: string
        }
        Update: {
          user_id?: string
          house_id?: number
          interaction_type?: string
        }
      }
      recommendations: {
        Row: {
          id: number
          user_id: string
          house_id: number
          score: number
          algorithm_version: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          house_id: number
          score: number
          algorithm_version?: string | null
        }
        Update: {
          user_id?: string
          house_id?: number
          score?: number
          algorithm_version?: string | null
        }
      }
    }
  }
}
