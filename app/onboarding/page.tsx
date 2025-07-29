"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart, X, MapPin, Home } from "lucide-react"
import { useRouter } from "next/navigation"

interface House {
  id: number
  title: string
  price: number
  size: number
  bedrooms: number
  bathrooms: number
  location: string
  imageUrls: string[]
  tags: string[]
}

export default function OnboardingPage() {
  const [houses, setHouses] = useState<House[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [interactions, setInteractions] = useState<Array<{ houseId: number; type: "like" | "dislike" }>>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    loadRandomHouses()
  }, [])

  const loadRandomHouses = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/houses/random?limit=20", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setHouses(data)
      }
    } catch (error) {
      console.error("Error loading houses:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInteraction = async (houseId: number, type: "like" | "dislike") => {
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

      const newInteractions = [...interactions, { houseId, type }]
      setInteractions(newInteractions)

      if (newInteractions.length >= 10) {
        // Generate recommendations and navigate
        await generateRecommendations()
        router.push("/recommendations")
      } else {
        setCurrentIndex((prev) => prev + 1)
      }
    } catch (error) {
      console.error("Error recording interaction:", error)
    }
  }

  const generateRecommendations = async () => {
    try {
      const token = localStorage.getItem("token")
      await fetch("/api/recommendations/generate", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    } catch (error) {
      console.error("Error generating recommendations:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading properties...</p>
        </div>
      </div>
    )
  }

  const currentHouse = houses[currentIndex]
  const progress = (interactions.length / 10) * 100

  if (!currentHouse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No more properties available</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Home className="h-8 w-8 text-indigo-600 mr-2" />
              <span className="text-2xl font-bold text-gray-900">RentAI</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{interactions.length} / 10 completed</span>
              <Progress value={progress} className="w-32" />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Help us learn your preferences</h1>
          <p className="text-xl text-gray-600 mb-6">Like or pass on properties to get personalized recommendations</p>
          <div className="flex justify-center items-center space-x-4 mb-8">
            <Badge variant="outline" className="text-lg px-4 py-2">
              Property {interactions.length + 1} of 10
            </Badge>
          </div>
        </div>

        <div className="max-w-md mx-auto">
          <Card className="overflow-hidden shadow-xl">
            <div className="relative">
              <img
                src={currentHouse.imageUrls[0] || "/placeholder.svg"}
                alt={currentHouse.title}
                className="w-full h-64 object-cover"
              />
              <Badge className="absolute top-4 right-4 bg-green-500">Available</Badge>
            </div>

            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{currentHouse.title}</h2>

              <div className="flex items-center text-gray-600 mb-4">
                <MapPin className="h-4 w-4 mr-1" />
                {currentHouse.location}
              </div>

              <div className="flex justify-between items-center mb-4">
                <span className="text-3xl font-bold text-green-600">${currentHouse.price.toLocaleString()}/mo</span>
                <span className="text-gray-500">{currentHouse.size} sq ft</span>
              </div>

              <div className="flex justify-between text-gray-600 mb-6">
                <span>{currentHouse.bedrooms} bed</span>
                <span>{currentHouse.bathrooms} bath</span>
              </div>

              <div className="flex space-x-4">
                <Button
                  onClick={() => handleInteraction(currentHouse.id, "dislike")}
                  variant="outline"
                  size="lg"
                  className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                >
                  <X className="mr-2 h-5 w-5" />
                  Pass
                </Button>
                <Button
                  onClick={() => handleInteraction(currentHouse.id, "like")}
                  size="lg"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <Heart className="mr-2 h-5 w-5" />
                  Like
                </Button>
              </div>
            </CardContent>
          </Card>

          {interactions.length === 9 && (
            <div className="text-center mt-6">
              <p className="text-lg font-medium text-indigo-600">One more property to go! 🎉</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
