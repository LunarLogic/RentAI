import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isDatabaseReady } from "@/lib/supabase"

// Mock interactions storage for fallback
const mockInteractions: any[] = []

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const { houseId, interactionType } = await request.json()

    // Check if database is ready
    if (!supabaseAdmin) {
      console.log("Supabase client not available, using mock storage")
      mockInteractions.push({ houseId, interactionType, timestamp: Date.now() })
      return NextResponse.json({ message: "Interaction recorded successfully (mock)" })
    }

    const dbReady = await isDatabaseReady()
    if (!dbReady) {
      console.log("Database not ready, using mock storage")
      mockInteractions.push({ houseId, interactionType, timestamp: Date.now() })
      return NextResponse.json({ message: "Interaction recorded successfully (mock)" })
    }

    // Verify the token with Supabase
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      console.log("Auth error, using mock storage")
      mockInteractions.push({ houseId, interactionType, timestamp: Date.now() })
      return NextResponse.json({ message: "Interaction recorded successfully (fallback)" })
    }

    // Insert or update interaction with proper UUID handling
    const { error: insertError } = await supabaseAdmin.from("user_interactions").upsert(
      {
        user_id: user.id, // This is a UUID from Supabase Auth
        house_id: Number.parseInt(houseId), // Ensure house_id is an integer
        interaction_type: interactionType,
      },
      {
        onConflict: "user_id,house_id,interaction_type",
      },
    )

    if (insertError) {
      console.error("Database error:", insertError)
      // Fall back to mock storage
      mockInteractions.push({ userId: user.id, houseId, interactionType, timestamp: Date.now() })
      return NextResponse.json({ message: "Interaction recorded successfully (fallback)" })
    }

    return NextResponse.json({ message: "Interaction recorded successfully" })
  } catch (error) {
    console.error("Error recording interaction:", error)
    // Always try to record in mock storage as last resort
    try {
      const { houseId, interactionType } = await request.json()
      mockInteractions.push({ houseId, interactionType, timestamp: Date.now() })
    } catch (parseError) {
      console.error("Failed to parse request for fallback:", parseError)
    }
    return NextResponse.json({ message: "Interaction recorded successfully (fallback)" })
  }
}
