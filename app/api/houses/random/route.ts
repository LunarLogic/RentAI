import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isDatabaseReady } from "@/lib/supabase"

// Fallback data for when database is not available
const fallbackHouses = [
  {
    id: 1,
    title: "Modern Downtown Apartment",
    description: "Stylish apartment in the heart of downtown",
    price: 2500,
    size: 850,
    bedrooms: 2,
    bathrooms: 2,
    location: "Downtown Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["modern", "downtown", "apartment", "luxury", "city-view"],
  },
  {
    id: 2,
    title: "Cozy Suburban House",
    description: "Family-friendly house with garden",
    price: 1800,
    size: 1200,
    bedrooms: 3,
    bathrooms: 2,
    location: "Bellevue, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["suburban", "family", "garden", "quiet", "spacious"],
  },
  {
    id: 3,
    title: "Luxury Waterfront Condo",
    description: "Premium condo with water views",
    price: 3200,
    size: 1100,
    bedrooms: 2,
    bathrooms: 2.5,
    location: "Waterfront District, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["luxury", "waterfront", "condo", "view", "premium"],
  },
  {
    id: 4,
    title: "Studio Loft in Arts District",
    description: "Creative space in vibrant neighborhood",
    price: 1400,
    size: 600,
    bedrooms: 1,
    bathrooms: 1,
    location: "Arts District, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["studio", "loft", "arts", "creative", "urban"],
  },
  {
    id: 5,
    title: "Victorian Townhouse",
    description: "Historic charm meets modern amenities",
    price: 2800,
    size: 1400,
    bedrooms: 3,
    bathrooms: 2.5,
    location: "Capitol Hill, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["victorian", "historic", "townhouse", "character", "renovated"],
  },
  {
    id: 6,
    title: "Minimalist Apartment",
    description: "Clean, modern living space",
    price: 2000,
    size: 750,
    bedrooms: 1,
    bathrooms: 1,
    location: "Fremont, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["minimalist", "modern", "clean", "efficient", "bright"],
  },
  {
    id: 7,
    title: "Family Home with Yard",
    description: "Perfect for families with children",
    price: 2200,
    size: 1600,
    bedrooms: 4,
    bathrooms: 3,
    location: "Redmond, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["family", "yard", "spacious", "suburban", "safe"],
  },
  {
    id: 8,
    title: "Industrial Loft",
    description: "Converted warehouse with exposed brick",
    price: 2600,
    size: 1000,
    bedrooms: 2,
    bathrooms: 2,
    location: "SODO, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["industrial", "loft", "exposed-brick", "converted", "unique"],
  },
  {
    id: 9,
    title: "Eco-Friendly Cottage",
    description: "Sustainable living in green neighborhood",
    price: 1900,
    size: 900,
    bedrooms: 2,
    bathrooms: 1.5,
    location: "Phinney Ridge, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["eco-friendly", "cottage", "sustainable", "green", "cozy"],
  },
  {
    id: 10,
    title: "High-Rise Penthouse",
    description: "Luxury living with panoramic views",
    price: 4500,
    size: 1800,
    bedrooms: 3,
    bathrooms: 3,
    location: "Belltown, Seattle, WA",
    imageUrls: ["/placeholder.svg?height=300&width=400"],
    tags: ["penthouse", "luxury", "high-rise", "panoramic", "exclusive"],
  },
]

export async function GET(request: NextRequest) {
  let limit: number
  try {
    const { searchParams } = new URL(request.url)
    limit = Number.parseInt(searchParams.get("limit") || "20")

    // Check if database is ready
    if (!supabaseAdmin) {
      console.log("Supabase client not available, using fallback data")
      const shuffled = [...fallbackHouses].sort(() => 0.5 - Math.random())
      return NextResponse.json(shuffled.slice(0, Math.min(limit, fallbackHouses.length)))
    }

    const dbReady = await isDatabaseReady()
    if (!dbReady) {
      console.log("Database not ready, using fallback data")
      const shuffled = [...fallbackHouses].sort(() => 0.5 - Math.random())
      return NextResponse.json(shuffled.slice(0, Math.min(limit, fallbackHouses.length)))
    }

    // Try to get houses from database
    const { data: houses, error } = await supabaseAdmin.from("houses").select("*").eq("is_active", true).limit(limit)

    if (error) {
      console.error("Database error:", error)
      console.log("Using fallback data due to database error")
      const shuffled = [...fallbackHouses].sort(() => 0.5 - Math.random())
      return NextResponse.json(shuffled.slice(0, Math.min(limit, fallbackHouses.length)))
    }

    // If no houses in database, return fallback
    if (!houses || houses.length === 0) {
      console.log("No houses found in database, using fallback data")
      const shuffled = [...fallbackHouses].sort(() => 0.5 - Math.random())
      return NextResponse.json(shuffled.slice(0, Math.min(limit, fallbackHouses.length)))
    }

    // Shuffle the results to make them random
    const shuffledHouses = houses.sort(() => 0.5 - Math.random())

    // Transform data to match frontend expectations
    const transformedHouses = shuffledHouses.map((house) => ({
      id: house.id,
      title: house.title,
      description: house.description,
      price: house.price,
      size: house.size,
      bedrooms: house.bedrooms,
      bathrooms: house.bathrooms,
      location: `${house.location_city}, ${house.location_state}`,
      imageUrls: house.image_urls || ["/placeholder.svg?height=300&width=400"],
      tags: house.tags || [],
    }))

    return NextResponse.json(transformedHouses)
  } catch (error) {
    console.error("Error fetching random houses:", error)
    console.log("Using fallback data due to catch error")
    const shuffled = [...fallbackHouses].sort(() => 0.5 - Math.random())
    return NextResponse.json(shuffled.slice(0, Math.min(limit || 20, fallbackHouses.length)))
  }
}
