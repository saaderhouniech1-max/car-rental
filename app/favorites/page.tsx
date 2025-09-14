import { ParallaxSection } from "@/components/parallax-section"
import { ScrollReveal } from "@/components/scroll-reveal"
import { UserSidebar } from "@/components/user-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Heart } from "lucide-react"
import Image from "next/image"

export default function FavoritesPage() {
  const favorites = [
    {
      name: "Jeep Renegade",
      seats: 4,
      luggage: 2,
      doors: 4,
      fuel: "Petrol",
      horsepower: 500,
      engine: 3000,
      drive: "4x4",
      type: "Hatchback",
      price: 265,
      image: "/images/Jeep Renegade.png",
    },
    {
      name: "BMW M2",
      seats: 4,
      luggage: 2,
      doors: 4,
      fuel: "Petrol",
      horsepower: 500,
      engine: 3000,
      drive: "4x4",
      type: "Hatchback",
      price: 244,
      image: "/images/BMW M2.webp",
    },
    {
      name: "Ferrari Enzo",
      seats: 4,
      luggage: 2,
      doors: 4,
      fuel: "Petrol",
      horsepower: 500,
      engine: 3000,
      drive: "4x4",
      type: "Hatchback",
      price: 167,
      image: "/images/Ferrari Enzo.jpg",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <ParallaxSection backgroundImage="/images/hero-car.jpg" className="py-20" speed={0.3} overlayOpacity={0.8}>
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">My Favorite Cars</h1>
          </ScrollReveal>
        </div>
      </ParallaxSection>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex gap-8">
          <UserSidebar />

          <div className="flex-1 space-y-6">
            {favorites.map((car, index) => (
              <ScrollReveal key={car.name} delay={index * 100}>
                <Card className="overflow-hidden">
                  <div className="flex">
                    <div className="relative w-80 h-48">
                      <Image src={car.image || "/placeholder.svg"} alt={car.name} fill className="object-cover" />
                    </div>
                    <CardContent className="flex-1 p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-2xl font-bold text-gray-900">{car.name}</h3>
                        <Heart className="h-6 w-6 text-red-500 fill-current" />
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div>
                          <p className="text-sm text-gray-600">Seats:</p>
                          <p className="font-semibold">{car.seats}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Horsepower:</p>
                          <p className="font-semibold">{car.horsepower}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Luggage:</p>
                          <p className="font-semibold">{car.luggage}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Engine:</p>
                          <p className="font-semibold">{car.engine}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Doors:</p>
                          <p className="font-semibold">{car.doors}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Drive:</p>
                          <p className="font-semibold">{car.drive}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fuel:</p>
                          <p className="font-semibold">{car.fuel}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Type:</p>
                          <p className="font-semibold">{car.type}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Daily rate from</p>
                          <p className="text-3xl font-bold text-gray-900">${car.price}</p>
                        </div>
                        <Button className="bg-green-500 hover:bg-green-600 text-white px-8">Rent Now</Button>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
