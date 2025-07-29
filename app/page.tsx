"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Home, Users, Sparkles } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [featuredHouses, setFeaturedHouses] = useState([])

  useEffect(() => {
    // Load featured houses
    loadFeaturedHouses()
  }, [])

  const loadFeaturedHouses = async () => {
    try {
      const response = await fetch("/api/houses/featured")
      const houses = await response.json()
      setFeaturedHouses(houses.slice(0, 3))
    } catch (error) {
      console.error("Error loading featured houses:", error)
    }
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
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Find Your Perfect Rental with <span className="text-indigo-600">AI-Powered</span> Recommendations
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Discover rental properties tailored to your preferences. Our intelligent system learns from your choices to
            recommend homes you'll love.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/signup">
              <Button size="lg" className="px-8 py-3">
                <Sparkles className="mr-2 h-5 w-5" />
                Start Finding Homes
              </Button>
            </Link>
            <Link href="/browse">
              <Button variant="outline" size="lg" className="px-8 py-3 bg-transparent">
                Browse Properties
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How RentAI Works</h2>
            <p className="text-lg text-gray-600">Three simple steps to find your dream rental</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">1. Tell Us Your Preferences</h3>
              <p className="text-gray-600">Like or pass on 10 properties to help our AI understand your taste</p>
            </div>

            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">2. Get AI Recommendations</h3>
              <p className="text-gray-600">Our intelligent system finds properties that match your preferences</p>
            </div>

            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Home className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">3. Find Your Home</h3>
              <p className="text-gray-600">Browse personalized recommendations and contact property owners</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Properties</h2>
            <p className="text-lg text-gray-600">Discover some of our most popular rental listings</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                id: 1,
                title: "Modern Downtown Apartment",
                price: 2500,
                size: 850,
                bedrooms: 2,
                bathrooms: 2,
                location: "Downtown Seattle, WA",
                image: "/placeholder.svg?height=300&width=400",
              },
              {
                id: 2,
                title: "Cozy Suburban House",
                price: 1800,
                size: 1200,
                bedrooms: 3,
                bathrooms: 2,
                location: "Bellevue, WA",
                image: "/placeholder.svg?height=300&width=400",
              },
              {
                id: 3,
                title: "Luxury Waterfront Condo",
                price: 3200,
                size: 1100,
                bedrooms: 2,
                bathrooms: 2.5,
                location: "Waterfront District, WA",
                image: "/placeholder.svg?height=300&width=400",
              },
            ].map((house) => (
              <Card key={house.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img src={house.image || "/placeholder.svg"} alt={house.title} className="w-full h-48 object-cover" />
                  <Badge className="absolute top-2 right-2 bg-green-500">Available</Badge>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{house.title}</CardTitle>
                  <CardDescription className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {house.location}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-2xl font-bold text-green-600">${house.price.toLocaleString()}/mo</span>
                    <span className="text-gray-500">{house.size} sq ft</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{house.bedrooms} bed</span>
                    <span>{house.bathrooms} bath</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/browse">
              <Button variant="outline" size="lg">
                View All Properties
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Home className="h-6 w-6 mr-2" />
                <span className="text-xl font-bold">RentAI</span>
              </div>
              <p className="text-gray-400">AI-powered rental recommendations to help you find your perfect home.</p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/browse" className="hover:text-white">
                    Browse Properties
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-white">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/about" className="hover:text-white">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="hover:text-white">
                    Careers
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/help" className="hover:text-white">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 RentAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
