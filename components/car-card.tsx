import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Users, Car, Fuel, Star, MapPin, Brain } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Car as CarType } from "@/lib/api"

interface CarCardProps {
  car: CarType
}

export function CarCard({ car }: CarCardProps) {
  const carName = `${car.brand} ${car.model}`;
  const dailyRate = car.dailyRate;
  const isElectric = car.fuelType.toLowerCase() === 'electric';
  
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-lg bg-white group">
      <div className="relative">
        <Image
          src={car.image || "/placeholder.svg"}
          alt={carName}
          width={400}
          height={200}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Favorite Button */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-sm hover:bg-white transition-colors">
          <Heart className="h-4 w-4 text-gray-600 hover:text-red-500 transition-colors cursor-pointer" />
        </div>
        
        {/* Rating Badge */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 shadow-sm">
          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 text-yellow-500 fill-current" />
            <span className="text-xs font-medium text-gray-700">
              {car.averageRating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-500">({car.totalReviews})</span>
          </div>
        </div>
        
        {/* AI Badge for Electric */}
        {isElectric && (
          <div className="absolute bottom-4 left-4 bg-green-500 text-white rounded-full px-3 py-1 shadow-sm">
            <div className="flex items-center space-x-1">
              <Brain className="h-3 w-3" />
              <span className="text-xs font-bold">ECO AI</span>
            </div>
          </div>
        )}
        
        {/* Availability Status */}
        <div className="absolute bottom-4 right-4">
          <Badge 
            variant={car.isAvailable ? "default" : "secondary"}
            className={car.isAvailable ? "bg-green-500 hover:bg-green-600" : "bg-gray-500"}
          >
            {car.isAvailable ? "Available" : "Unavailable"}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">{carName}</h3>
            <div className="flex items-center space-x-2">
              <p className="text-gray-600">{car.type}</p>
              <span className="text-gray-400">•</span>
              <p className="text-gray-600">{car.year}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-green-600">${dailyRate}</p>
            <p className="text-sm text-gray-600">per day</p>
          </div>
        </div>

        {/* Car Details */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="flex items-center text-sm text-gray-600">
            <Users className="h-4 w-4 text-green-600 mr-2" />
            <span>{car.seats} seats</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Car className="h-4 w-4 text-green-600 mr-2" />
            <span>{car.doors} doors</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <div className="w-4 h-4 bg-green-600 rounded mr-2"></div>
            <span>{car.luggage} bags</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Fuel className="h-4 w-4 text-green-600 mr-2" />
            <span>{car.fuelType}</span>
          </div>
        </div>

        {/* Transmission */}
        <div className="mb-4">
          <Badge variant="outline" className="text-xs">
            {car.transmission}
          </Badge>
        </div>

        {/* Features */}
        {car.features && car.features.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-1">
              {car.features.slice(0, 3).map((feature, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {feature}
                </Badge>
              ))}
              {car.features.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{car.features.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link href={`/booking?carId=${car.id}`}>
            <Button 
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium"
              disabled={!car.isAvailable}
            >
              {car.isAvailable ? "Book Now" : "Unavailable"}
            </Button>
          </Link>
          
          {/* Morocco Booking Option */}
          <Link href={`/booking/morocco?carId=${car.id}`}>
            <Button 
              variant="outline" 
              className="w-full border-red-500 text-red-600 hover:bg-red-50"
              disabled={!car.isAvailable}
            >
              <div className="flex items-center space-x-2">
                <span>🇲🇦</span>
                <span>Book for Morocco</span>
              </div>
            </Button>
          </Link>
          
          <Link href={`/cars/${car.id}`}>
            <Button variant="outline" className="w-full">
              View Details
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
