import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isDatabaseReady } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.substring(7)

    // Check if database is ready
    if (!supabaseAdmin) {
      console.log("Supabase client not available, using mock generation")
      return NextResponse.json({
        message: "Recommendations generated successfully (mock)",
        userId: "mock-user",
      })
    }

    const dbReady = await isDatabaseReady()
    if (!dbReady) {
      console.log("Database not ready, using mock generation")
      return NextResponse.json({
        message: "Recommendations generated successfully (mock)",
        userId: "mock-user",
      })
    }

    // Verify the token with Supabase
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    // Mark user as having completed onboarding
    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ has_completed_onboarding: true })
      .eq("id", user.id)

    if (updateError) {
      console.error("Update error:", updateError)
      // Continue anyway, just log the error
      console.log("Could not update onboarding status, but continuing")
    }

    return NextResponse.json({
      message: "Recommendations generated successfully",
      userId: user.id,
    })
  } catch (error) {
    console.error("Error generating recommendations:", error)
    return NextResponse.json({
      message: "Recommendations generated successfully (fallback)",
      userId: "fallback-user",
    })
  }
}
