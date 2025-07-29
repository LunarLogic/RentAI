"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, MapPin, Home, Search, Filter, Star, Eye } from "lucide-react"
import Link from "next/link"

interface House {
  id: number
  title: string
  price: number
  size: number
  bedrooms: number
  bathrooms: number
  location: string
  imageUrls: string[]
  score?: number
}

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<House[]>([])
  const [filteredRecommendations, setFilteredRecommendations] = useState<House[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    minSize: "",
    bedrooms: "",
    location: "",
  })

  useEffect(() => {
    loadRecommendations()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [recommendations, filters])

  const loadRecommendations = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/recommendations", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setRecommendations(data)
      }
    } catch (error) {
      console.error("Error loading recommendations:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...recommendations]

    if (filters.minPrice) {
      filtered = filtered.filter((house) => house.price >= Number.parseInt(filters.minPrice))
    }
    if (filters.maxPrice) {
      filtered = filtered.filter((house) => house.price <= Number.parseInt(filters.maxPrice))
    }
    if (filters.minSize) {
      filtered = filtered.filter((house) => house.size >= Number.parseInt(filters.minSize))
    }
    if (filters.bedrooms) {
      filtered = filtered.filter((house) => house.bedrooms >= Number.parseInt(filters.bedrooms))
    }
    if (filters.location) {
      filtered = filtered.filter((house) => house.location.toLowerCase().includes(filters.location.toLowerCase()))
    }

    setFilteredRecommendations(filtered)
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleInteraction = async (houseId: number, type: "like" | "dislike" | "view") => {
    try {
      const token = localStorage.getItem("token")
      await fetch("/api/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          houseId,
          interactionType: type,
        }),
      })
    } catch (error) {
      console.error("Error recording interaction:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your recommendations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Home className="h-8 w-8 text-indigo-600 mr-2" />
              <span className="text-2xl font-bold text-gray-900">RentAI</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/profile">
                <Button variant="ghost">Profile</Button>
              </Link>
              <Button variant="outline">Sign Out</Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Personalized Recommendations</h1>
          <p className="text-gray-600">
            Based on your preferences, we found {filteredRecommendations.length} properties you might love
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
                <Input
                  type="number"
                  placeholder="$1,000"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
                <Input
                  type="number"
                  placeholder="$5,000"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Size (sq ft)</label>
                <Input
                  type="number"
                  placeholder="500"
                  value={filters.minSize}
                  onChange={(e) => handleFilterChange("minSize", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                <Select value={filters.bedrooms} onValueChange={(value) => handleFilterChange("bedrooms", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <Input
                  placeholder="City, State"
                  value={filters.location}
                  onChange={(e) => handleFilterChange("location", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations Grid */}
        {filteredRecommendations.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
            <p className="text-gray-600">Try adjusting your filters to see more results</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecommendations.map((house) => (
              <Card key={house.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={house.imageUrls[0] || "/placeholder.svg"}
                    alt={house.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 left-2 flex space-x-2">
                    <Badge className="bg-indigo-500">
                      <Star className="h-3 w-3 mr-1" />
                      {house.score ? (house.score * 100).toFixed(0) : 95}% Match
                    </Badge>
                  </div>
                  <Badge className="absolute top-2 right-2 bg-green-500">Available</Badge>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{house.title}</h3>
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    {house.location}
                  </div>

                  <div className="flex justify-between items-center mb-2">
                    <span className="text-2xl font-bold text-green-600">${house.price.toLocaleString()}/mo</span>
                    <span className="text-gray-500">{house.size} sq ft</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600 mb-4">
                    <span>{house.bedrooms} bed</span>
                    <span>{house.bathrooms} bath</span>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => handleInteraction(house.id, "view")}
                    >
                      <Eye className="mr-1 h-4 w-4" />
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => handleInteraction(house.id, "like")}
                    >
                      <Heart className="mr-1 h-4 w-4" />
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
