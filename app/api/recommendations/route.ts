import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isDatabaseReady } from "@/lib/supabase"

// Mock recommendations for fallback
const mockRecommendations = [
  {
    id: 11,
    title: "Charming Craftsman Bungalow",
    price: 2100,
    size: 1050,
    bedrooms: 2,
    bathrooms: 2,
    location: "Wallingford, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    score: 0.95,
  },
  {
    id: 12,
    title: "Contemporary Condo",
    price: 2400,
    size: 900,
    bedrooms: 2,
    bathrooms: 2,
    location: "South Lake Union, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    score: 0.92,
  },
  {
    id: 13,
    title: "Garden Apartment",
    price: 1950,
    size: 800,
    bedrooms: 1,
    bathrooms: 1,
    location: "Queen Anne, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    score: 0.89,
  },
  {
    id: 14,
    title: "Urban Townhome",
    price: 2700,
    size: 1300,
    bedrooms: 3,
    bathrooms: 2.5,
    location: "Ballard, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    score: 0.87,
  },
  {
    id: 15,
    title: "Renovated Duplex",
    price: 2200,
    size: 1100,
    bedrooms: 2,
    bathrooms: 2,
    location: "Georgetown, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    score: 0.85,
  },
  {
    id: 16,
    title: "Modern Studio",
    price: 1600,
    size: 550,
    bedrooms: 1,
    bathrooms: 1,
    location: "University District, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    score: 0.83,
  },
]

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.substring(7)

    // Check if database is ready
    if (!supabaseAdmin) {
      console.log("Supabase client not available, using mock recommendations")
      return NextResponse.json(mockRecommendations)
    }

    const dbReady = await isDatabaseReady()
    if (!dbReady) {
      console.log("Database not ready, using mock recommendations")
      return NextResponse.json(mockRecommendations)
    }

    // Verify the token with Supabase
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      console.log("Auth error, using mock recommendations")
      return NextResponse.json(mockRecommendations)
    }

    // Get user's liked houses to generate recommendations
    const { data: interactions, error: interactionsError } = await supabaseAdmin
      .from("user_interactions")
      .select("house_id, interaction_type")
      .eq("user_id", user.id) // user.id is already a UUID
      .eq("interaction_type", "like")

    if (interactionsError) {
      console.error("Interactions error:", interactionsError)
      return NextResponse.json(mockRecommendations)
    }

    const likedHouseIds = interactions.map((i) => i.house_id)

    // Simple recommendation: get houses similar to liked ones
    let recommendationsQuery = supabaseAdmin.from("houses").select("*").eq("is_active", true).limit(20)

    // Exclude already interacted houses
    if (likedHouseIds.length > 0) {
      recommendationsQuery = recommendationsQuery.not("id", "in", `(${likedHouseIds.join(",")})`)
    }

    const { data: houses, error: housesError } = await recommendationsQuery

    if (housesError) {
      console.error("Houses error:", housesError)
      return NextResponse.json(mockRecommendations)
    }

    // Transform and add mock scores
    const recommendations = houses.map((house, index) => ({
      id: house.id,
      title: house.title,
      price: house.price,
      size: house.size,
      bedrooms: house.bedrooms,
      bathrooms: house.bathrooms,
      location: `${house.location_city}, ${house.location_state}`,
      imageUrls: house.image_urls || ["/placeholder.svg?height=300&width=400"],
      score: 0.95 - index * 0.02, // Mock decreasing scores
    }))

    return NextResponse.json(recommendations)
  } catch (error) {
    console.error("Error fetching recommendations:", error)
    return NextResponse.json(mockRecommendations)
  }
}
