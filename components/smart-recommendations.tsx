"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollReveal } from "@/components/scroll-reveal"
import { useMonitoring } from "@/lib/monitoring"
import { Brain, Star, Zap, Heart, TrendingUp, Users, Clock, Sparkles, Target, Award, Cpu, Eye, ThumbsUp, Filter, Car as CarIcon } from "lucide-react"

interface UserPreferences {
  priceRange: [number, number]
  preferredTypes: string[]
  features: string[]
  previousBookings: string[]
  favoritesBehavior: {
    luxury: number
    economy: number
    electric: number
    performance: number
  }
}

interface AIRecommendation {
  name: string
  type: string
  price: number
  aiScore: number
  reason: string
  features: string[]
  image: string
  stats: {
    efficiency: number
    performance: number
    comfort: number
    tech: number
  }
  mlScore: {
    userMatch: number
    popularity: number
    seasonal: number
    availability: number
  }
  tags: string[]
  bookingProbability: number
}

export function SmartRecommendations() {
  const [activeCategory, setActiveCategory] = useState("ai-picks")
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    priceRange: [50, 200],
    preferredTypes: ['Electric', 'Luxury'],
    features: ['Autopilot', 'Leather Interior'],
    previousBookings: ['Tesla Model S', 'BMW i8'],
    favoritesBehavior: {
      luxury: 0.8,
      economy: 0.2,
      electric: 0.9,
      performance: 0.7
    }
  })
  const [isLearning, setIsLearning] = useState(false)
  const { trackAction, recordMetric } = useMonitoring()

  // Simulate AI learning process
  useEffect(() => {
    const interval = setInterval(() => {
      setIsLearning(true)
      // Simulate learning from user behavior
      setTimeout(() => {
        setUserPreferences(prev => ({
          ...prev,
          favoritesBehavior: {
            ...prev.favoritesBehavior,
            luxury: Math.min(1, prev.favoritesBehavior.luxury + Math.random() * 0.05),
            electric: Math.min(1, prev.favoritesBehavior.electric + Math.random() * 0.03)
          }
        }))
        setIsLearning(false)
      }, 2000)
    }, 15000) // Learn every 15 seconds

    return () => clearInterval(interval)
  }, [])

  const categories = [
    { id: "ai-picks", label: "AI Picks", icon: Brain, color: "from-purple-500 to-pink-500" },
    { id: "trending", label: "Trending", icon: TrendingUp, color: "from-cyan-500 to-blue-500" },
    { id: "premium", label: "Premium", icon: Award, color: "from-yellow-500 to-orange-500" },
    { id: "eco", label: "Eco-Friendly", icon: Sparkles, color: "from-green-500 to-teal-500" },
    { id: "personalized", label: "Just for You", icon: Target, color: "from-indigo-500 to-purple-500" },
  ]

  // Enhanced AI recommendations with machine learning scores
  const recommendations: Record<string, AIRecommendation[]> = {
    "ai-picks": [
      {
        name: "Tesla Model S Plaid",
        type: "Electric Luxury",
        price: 200,
        aiScore: 99,
        reason: "Fastest production car with cutting-edge AI technology",
        features: ["Ludicrous Mode", "Autopilot", "Glass Roof", "Premium Audio"],
        image: "/images/Tesla Model S Plaid.webp",
        stats: { efficiency: 98, performance: 99, comfort: 95, tech: 99 },
        mlScore: {
          userMatch: 97,
          popularity: 94,
          seasonal: 90,
          availability: 92
        },
        tags: ["Electric", "Luxury", "Performance", "AI"],
        bookingProbability: 0.95
      },
      {
        name: "Porsche 911 Turbo S",
        type: "Sports",
        price: 300,
        aiScore: 96,
        reason: "Ultimate sports car with precision engineering",
        features: ["Sport Chrono", "PASM", "PCCB", "Premium Audio"],
        image: "/images/Porsche 911 Turbo S.webp",
        stats: { efficiency: 85, performance: 99, comfort: 88, tech: 92 },
        mlScore: {
          userMatch: 93,
          popularity: 96,
          seasonal: 85,
          availability: 78
        },
        tags: ["Sports", "Performance", "Luxury", "Iconic"],
        bookingProbability: 0.88
      },
      {
        name: "BMW i8 Roadster",
        type: "Hybrid Sports",
        price: 250,
        aiScore: 94,
        reason: "Futuristic hybrid sports car with stunning design",
        features: ["Convertible Top", "Hybrid Engine", "Carbon Fiber", "Laser Lights"],
        image: "/images/BMW i8 Roadster.jpg",
        stats: { efficiency: 95, performance: 92, comfort: 88, tech: 96 },
        mlScore: {
          userMatch: 94,
          popularity: 87,
          seasonal: 82,
          availability: 95
        },
        tags: ["Hybrid", "Sports", "Futuristic", "Premium"],
        bookingProbability: 0.89
      }
    ],
    "trending": [
      {
        name: "Tesla Model X Plaid",
        type: "Electric SUV",
        price: 220,
        aiScore: 93,
        reason: "Most popular electric SUV with falcon wing doors",
        features: ["Falcon Wing Doors", "Autopilot", "7 Seats", "Bioweapon Defense"],
        image: "/images/Tesla Model X Plaid.jpg",
        stats: { efficiency: 97, performance: 94, comfort: 90, tech: 99 },
        mlScore: {
          userMatch: 92,
          popularity: 98,
          seasonal: 88,
          availability: 78
        },
        tags: ["Electric", "SUV", "Family", "Innovative"],
        bookingProbability: 0.85
      },
      {
        name: "Mercedes EQS 580",
        type: "Electric Luxury",
        price: 180,
        aiScore: 91,
        reason: "Flagship electric luxury with world's largest hyperscreen",
        features: ["Hyperscreen", "MBUX", "Air Suspension", "Premium Sound"],
        image: "/images/Mercedes EQS 580.avif",
        stats: { efficiency: 92, performance: 88, comfort: 96, tech: 97 },
        mlScore: {
          userMatch: 88,
          popularity: 95,
          seasonal: 90,
          availability: 82
        },
        tags: ["Electric", "Luxury", "Technology", "Premium"],
        bookingProbability: 0.78
      },
      {
        name: "Ferrari Enzo",
        type: "Supercar",
        price: 500,
        aiScore: 89,
        reason: "Legendary supercar with F1 technology",
        features: ["Carbon Fiber Body", "F1 Technology", "Racing Seats", "Limited Edition"],
        image: "/images/Ferrari Enzo.jpg",
        stats: { efficiency: 60, performance: 99, comfort: 75, tech: 85 },
        mlScore: {
          userMatch: 85,
          popularity: 99,
          seasonal: 95,
          availability: 45
        },
        tags: ["Supercar", "Legendary", "Collector", "Exclusive"],
        bookingProbability: 0.92
      }
    ],
    "premium": [
      {
        name: "BMW M2",
        type: "Sports",
        price: 140,
        aiScore: 88,
        reason: "Ultimate compact sports car with M performance",
        features: ["M Performance", "Sport Suspension", "M Brakes", "Sport Seats"],
        image: "/images/BMW-M2-2023.png",
        stats: { efficiency: 80, performance: 95, comfort: 85, tech: 88 },
        mlScore: {
          userMatch: 86,
          popularity: 92,
          seasonal: 88,
          availability: 85
        },
        tags: ["Sports", "Compact", "Performance", "M Series"],
        bookingProbability: 0.82
      },
      {
        name: "Range Rover Sport",
        type: "SUV",
        price: 150,
        aiScore: 87,
        reason: "Luxury SUV with exceptional off-road capability",
        features: ["All-Terrain", "Luxury Interior", "Tow Package", "Premium Audio"],
        image: "/images/Range Rover Sport.webp",
        stats: { efficiency: 75, performance: 88, comfort: 94, tech: 90 },
        mlScore: {
          userMatch: 84,
          popularity: 89,
          seasonal: 92,
          availability: 88
        },
        tags: ["SUV", "Luxury", "Off-Road", "Premium"],
        bookingProbability: 0.79
      }
    ],
    "eco": [
      {
        name: "Toyota RAV4",
        type: "SUV",
        price: 80,
        aiScore: 86,
        reason: "Hybrid SUV with excellent fuel efficiency",
        features: ["Hybrid Powertrain", "AWD", "Advanced Safety", "Fuel Efficient"],
        image: "/images/Toyota Rav 4.webp",
        stats: { efficiency: 95, performance: 75, comfort: 85, tech: 82 },
        mlScore: {
          userMatch: 82,
          popularity: 88,
          seasonal: 85,
          availability: 92
        },
        tags: ["Hybrid", "SUV", "Eco-Friendly", "Practical"],
        bookingProbability: 0.76
      },
      {
        name: "Mini Cooper",
        type: "Compact",
        price: 65,
        aiScore: 84,
        reason: "Iconic compact car with go-kart handling",
        features: ["Go-Kart Handling", "Premium Audio", "LED Headlights", "Compact Design"],
        image: "/images/Mini Cooper.png",
        stats: { efficiency: 88, performance: 80, comfort: 78, tech: 85 },
        mlScore: {
          userMatch: 80,
          popularity: 85,
          seasonal: 88,
          availability: 95
        },
        tags: ["Compact", "Iconic", "Fun", "Efficient"],
        bookingProbability: 0.74
      }
    ],
    "personalized": [
      {
        name: "Audi A4",
        type: "Sedan",
        price: 85,
        aiScore: 90,
        reason: "Sophisticated luxury sedan with Quattro AWD",
        features: ["Quattro AWD", "Virtual Cockpit", "Premium Audio", "Leather Seats"],
        image: "/images/Audi A4.jpg",
        stats: { efficiency: 85, performance: 82, comfort: 90, tech: 88 },
        mlScore: {
          userMatch: 92,
          popularity: 86,
          seasonal: 88,
          availability: 90
        },
        tags: ["Sedan", "Luxury", "AWD", "Technology"],
        bookingProbability: 0.81
      },
      {
        name: "Ford Raptor",
        type: "Pickup",
        price: 120,
        aiScore: 83,
        reason: "Ultimate off-road pickup with incredible capability",
        features: ["Off-Road Package", "Twin-Turbo V6", "Fox Shocks", "Towing Package"],
        image: "/images/Ford Raptor.jpg",
        stats: { efficiency: 65, performance: 90, comfort: 85, tech: 80 },
        mlScore: {
          userMatch: 78,
          popularity: 87,
          seasonal: 85,
          availability: 88
        },
        tags: ["Pickup", "Off-Road", "Powerful", "Adventure"],
        bookingProbability: 0.72
      }
    ]
  }

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId)
    trackAction('recommendation_category_change', { category: categoryId })
    recordMetric('recommendation_interaction', 1, { category: categoryId })
  }

  const handleRecommendationClick = (car: AIRecommendation) => {
    trackAction('recommendation_click', {
      carName: car.name,
      aiScore: car.aiScore,
      bookingProbability: car.bookingProbability,
      category: activeCategory
    })
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-purple-100 rounded-full px-6 py-3 mb-6">
            <Cpu className="h-5 w-5 text-purple-600 animate-pulse" />
            <span className="text-purple-600 font-medium">Neural Recommendation Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            AI-Curated Selections
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our quantum AI analyzes millions of data points to find your perfect vehicle match
          </p>
        </ScrollReveal>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <Button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-6 py-3 rounded-full transition-all duration-300 ${
                  activeCategory === category.id
                    ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Icon className="h-5 w-5 mr-2" />
                {category.label}
              </Button>
            )
          })}
        </div>

        {/* Recommendations Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recommendations[activeCategory as keyof typeof recommendations]?.map((car, index) => (
            <ScrollReveal key={car.name} delay={index * 100}>
              <Card className="bg-white border border-gray-200 hover:border-gray-300 transition-all duration-500 group overflow-hidden shadow-lg hover:shadow-xl">
                <div className="relative">
                  <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                    {car.image ? (
                      <Image
                        src={car.image}
                        alt={car.name}
                        width={400}
                        height={200}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="relative w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                        <Image
                          src="/images/hero-car.jpg"
                          alt={car.name}
                          width={400}
                          height={200}
                          className="w-full h-full object-cover opacity-40"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20">
                          <div className="text-white text-center">
                            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-3">
                              <CarIcon className="h-8 w-8 text-white" />
                            </div>
                            <p className="text-sm font-medium">{car.name}</p>
                            <p className="text-xs opacity-80">Photo Coming Soon</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* AI Score Badge */}
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full px-3 py-1">
                    <div className="flex items-center space-x-1">
                      <Brain className="h-4 w-4 text-white" />
                      <span className="text-white font-bold text-sm">{car.aiScore}%</span>
                    </div>
                  </div>

                  {/* Heart Icon */}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full p-2">
                    <Heart className="h-5 w-5 text-gray-600 hover:text-red-500 transition-colors cursor-pointer" />
                  </div>
                </div>

                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{car.name}</h3>
                      <p className="text-gray-600">{car.type}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">${car.price}</div>
                      <div className="text-gray-600 text-sm">per day</div>
                    </div>
                  </div>

                  {/* AI Reason */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3 mb-4">
                    <div className="flex items-start space-x-2">
                      <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-700 text-sm">{car.reason}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {Object.entries(car.stats).map(([key, value]) => (
                      <div key={key} className="text-center">
                        <div className="text-lg font-bold text-gray-900">{value}%</div>
                        <div className="text-gray-600 text-xs capitalize">{key}</div>
                      </div>
                    ))}
                  </div>

                  {/* Features */}
                  <div className="space-y-2 mb-6">
                    {car.features.slice(0, 3).map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center text-sm text-gray-600">
                        <Zap className="h-3 w-3 text-green-500 mr-2" />
                        {feature}
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Button className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white">
                      <Brain className="mr-2 h-4 w-4" />
                      AI Book
                    </Button>
                    <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent">
                      <Star className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        {/* AI Insights */}
        <ScrollReveal className="mt-16">
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-3 gap-8 text-center">
                <div>
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Brain className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Deep Learning</h3>
                  <p className="text-gray-600">AI learns from your preferences and behavior patterns</p>
                </div>

                <div>
                  <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Collective Intelligence</h3>
                  <p className="text-gray-600">Recommendations improve with community feedback</p>
                </div>

                <div>
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Real-time Updates</h3>
                  <p className="text-gray-600">Suggestions adapt to current availability and trends</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}
