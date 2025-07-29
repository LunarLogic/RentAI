import { type NextRequest, NextResponse } from "next/server"
import { isSupabaseConfigured } from "@/lib/supabase"

// Mock user storage for when Supabase is not available
const mockUsers: any[] = []
let mockUserIdCounter = 1

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, password } = await request.json()

    console.log("Registration attempt for:", email)

    // Check if Supabase is properly configured
    if (!isSupabaseConfigured()) {
      console.log("Supabase not configured, using mock authentication")
      return handleMockRegistration(firstName, lastName, email, password)
    }

    // If Supabase is configured, try to use it
    try {
      const { supabaseAdmin, isDatabaseReady } = await import("@/lib/supabase")

      if (!supabaseAdmin) {
        console.log("Supabase client not available, using mock")
        return handleMockRegistration(firstName, lastName, email, password)
      }

      // Check if database is ready
      const dbReady = await isDatabaseReady()
      if (!dbReady) {
        console.log("Database not ready, using mock")
        return handleMockRegistration(firstName, lastName, email, password)
      }

      // Create user with Supabase Auth
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          first_name: firstName,
          last_name: lastName,
        },
      })

      if (authError) {
        console.error("Supabase auth error:", authError)
        return handleMockRegistration(firstName, lastName, email, password)
      }

      // Try to insert user profile data with the correct UUID
      const { error: profileError } = await supabaseAdmin.from("users").insert({
        id: authData.user.id, // This is already a UUID from Supabase Auth
        email,
        first_name: firstName,
        last_name: lastName,
        has_completed_onboarding: false,
      })

      if (profileError) {
        console.error("Profile creation error:", profileError)
        // Clean up auth user and fall back to mock
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
        return handleMockRegistration(firstName, lastName, email, password)
      }

      console.log("Supabase user created successfully")

      return NextResponse.json({
        message: "User created successfully",
        user: {
          id: authData.user.id,
          firstName,
          lastName,
          email,
          hasCompletedOnboarding: false,
        },
      })
    } catch (supabaseError) {
      console.error("Supabase error, falling back to mock:", supabaseError)
      return handleMockRegistration(firstName, lastName, email, password)
    }
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ message: "Registration failed. Please try again." }, { status: 500 })
  }
}

function handleMockRegistration(firstName: string, lastName: string, email: string, password: string) {
  try {
    // Check if user already exists in mock storage
    const existingUser = mockUsers.find((u) => u.email === email)
    if (existingUser) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 })
    }

    const mockUser = {
      id: `mock-user-${mockUserIdCounter++}`,
      email,
      firstName,
      lastName,
      hasCompletedOnboarding: false,
      createdAt: new Date().toISOString(),
    }

    mockUsers.push(mockUser)

    // Create a simple mock token
    const mockToken = btoa(
      JSON.stringify({
        userId: mockUser.id,
        email,
        exp: Date.now() + 86400000, // 24 hours
      }),
    )

    console.log("Mock user created successfully:", mockUser.id)

    return NextResponse.json({
      message: "User created successfully (demo mode)",
      token: mockToken,
      user: mockUser,
    })
  } catch (error) {
    console.error("Mock registration error:", error)
    return NextResponse.json({ message: "Registration failed" }, { status: 500 })
  }
}
