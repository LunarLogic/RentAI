import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isDatabaseReady } from "@/lib/supabase"

// Fallback data in case database is not set up yet
const fallbackHouses = [
  {
    id: 1,
    title: "Modern Downtown Apartment",
    price: 2500,
    size: 850,
    bedrooms: 2,
    bathrooms: 2,
    location: "Downtown Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
  },
  {
    id: 2,
    title: "Cozy Suburban House",
    price: 1800,
    size: 1200,
    bedrooms: 3,
    bathrooms: 2,
    location: "Bellevue, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
  },
  {
    id: 3,
    title: "Luxury Waterfront Condo",
    price: 3200,
    size: 1100,
    bedrooms: 2,
    bathrooms: 2.5,
    location: "Waterfront District, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
  },
]

export async function GET(request: NextRequest) {
  try {
    // Check if database is ready
    if (!supabaseAdmin) {
      console.log("Supabase client not available, using fallback data")
      return NextResponse.json(fallbackHouses)
    }

    const dbReady = await isDatabaseReady()
    if (!dbReady) {
      console.log("Database not ready, using fallback data")
      return NextResponse.json(fallbackHouses)
    }

    // Try to get featured houses from database
    const { data: houses, error } = await supabaseAdmin
      .from("houses")
      .select("*")
      .eq("is_active", true)
      .order("price", { ascending: false })
      .limit(3)

    if (error) {
      console.error("Database error:", error)
      console.log("Using fallback data due to database error")
      return NextResponse.json(fallbackHouses)
    }

    // If no houses in database, return fallback
    if (!houses || houses.length === 0) {
      console.log("No houses found in database, using fallback data")
      return NextResponse.json(fallbackHouses)
    }

    // Transform data to match frontend expectations
    const transformedHouses = houses.map((house) => ({
      id: house.id,
      title: house.title,
      price: house.price,
      size: house.size,
      bedrooms: house.bedrooms,
      bathrooms: house.bathrooms,
      location: `${house.location_city}, ${house.location_state}`,
      imageUrls: house.image_urls || ["/placeholder.svg?height=300&width=400"],
    }))

    return NextResponse.json(transformedHouses)
  } catch (error) {
    console.error("Error fetching featured houses:", error)
    console.log("Using fallback data due to catch error")
    return NextResponse.json(fallbackHouses)
  }
}
