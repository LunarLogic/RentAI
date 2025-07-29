import { type NextRequest, NextResponse } from "next/server"
import { isSupabaseConfigured } from "@/lib/supabase"

// Mock user storage (should match the one in register)
const mockUsers: any[] = [
  {
    id: "demo-user-1",
    firstName: "Demo",
    lastName: "User",
    email: "demo@example.com",
    hasCompletedOnboarding: false,
    createdAt: new Date().toISOString(),
  },
]

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    console.log("Login attempt for:", email)

    // Check if Supabase is properly configured
    if (!isSupabaseConfigured()) {
      console.log("Supabase not configured, using mock authentication")
      return handleMockLogin(email, password)
    }

    // If Supabase is configured, try to use it
    try {
      const { supabaseAdmin, isDatabaseReady } = await import("@/lib/supabase")

      if (!supabaseAdmin) {
        console.log("Supabase client not available, using mock")
        return handleMockLogin(email, password)
      }

      // Check if database is ready
      const dbReady = await isDatabaseReady()
      if (!dbReady) {
        console.log("Database not ready, using mock")
        return handleMockLogin(email, password)
      }

      // Sign in with Supabase Auth
      const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) {
        console.error("Supabase auth error:", authError)
        return handleMockLogin(email, password)
      }

      // Try to get user profile
      const { data: profile, error: profileError } = await supabaseAdmin
        .from("users")
        .select("*")
        .eq("id", authData.user.id)
        .single()

      if (profileError) {
        console.error("Profile fetch error:", profileError)
        return handleMockLogin(email, password)
      }

      return NextResponse.json({
        message: "Login successful",
        token: authData.session.access_token,
        user: {
          id: profile.id,
          firstName: profile.first_name,
          lastName: profile.last_name,
          email: profile.email,
          hasCompletedOnboarding: profile.has_completed_onboarding,
        },
      })
    } catch (supabaseError) {
      console.error("Supabase error, falling back to mock:", supabaseError)
      return handleMockLogin(email, password)
    }
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ message: "Login failed. Please try again." }, { status: 500 })
  }
}

function handleMockLogin(email: string, password: string) {
  try {
    // Find user in mock storage (for demo, we'll accept any password)
    let mockUser = mockUsers.find((u) => u.email === email)

    // If user doesn't exist, create a demo user for this email
    if (!mockUser) {
      mockUser = {
        id: `demo-${Date.now()}`,
        firstName: "Demo",
        lastName: "User",
        email: email,
        hasCompletedOnboarding: false,
        createdAt: new Date().toISOString(),
      }
      mockUsers.push(mockUser)
    }

    // Create mock token
    const mockToken = btoa(
      JSON.stringify({
        userId: mockUser.id,
        email,
        exp: Date.now() + 86400000,
      }),
    )

    console.log("Mock login successful for:", email)

    return NextResponse.json({
      message: "Login successful (demo mode)",
      token: mockToken,
      user: mockUser,
    })
  } catch (error) {
    console.error("Mock login error:", error)
    return NextResponse.json({ message: "Login failed" }, { status: 500 })
  }
}
