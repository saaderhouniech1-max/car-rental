"use client"

import { ScrollReveal } from "@/components/scroll-reveal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"
import { FilterX, Settings } from "lucide-react"

interface Filters {
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  fuelType?: string;
  seats?: number;
  transmission?: string;
}

interface CarFiltersProps {
  onFiltersChange?: (filters: Filters) => void;
}

export function CarFilters({ onFiltersChange }: CarFiltersProps) {
  const [priceRange, setPriceRange] = useState([0, 500])
  const [selectedType, setSelectedType] = useState<string>('')
  const [selectedFuelType, setSelectedFuelType] = useState<string>('')
  const [selectedTransmission, setSelectedTransmission] = useState<string>('')
  const [selectedSeats, setSelectedSeats] = useState<number | undefined>()
  const [hasActiveFilters, setHasActiveFilters] = useState(false)

  // Update parent component when filters change
  useEffect(() => {
    const filters: Filters = {
      minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
      maxPrice: priceRange[1] < 500 ? priceRange[1] : undefined,
      type: selectedType || undefined,
      fuelType: selectedFuelType || undefined,
      transmission: selectedTransmission || undefined,
      seats: selectedSeats,
    }

    // Check if any filters are active
    const filtersActive = Object.values(filters).some(value => value !== undefined && value !== '')
    setHasActiveFilters(filtersActive)

    onFiltersChange?.(filters)
  }, [priceRange, selectedType, selectedFuelType, selectedTransmission, selectedSeats])

  const clearAllFilters = () => {
    setPriceRange([0, 500])
    setSelectedType('')
    setSelectedFuelType('')
    setSelectedTransmission('')
    setSelectedSeats(undefined)
  }

  const vehicleTypes = [
    { id: "all", label: "All Types" },
    { id: "sedan", label: "Sedan" },
    { id: "suv", label: "SUV" },
    { id: "hatchback", label: "Hatchback" },
    { id: "coupe", label: "Coupe" },
    { id: "convertible", label: "Convertible" },
    { id: "truck", label: "Truck" },
    { id: "electric", label: "Electric" },
    { id: "hybrid", label: "Hybrid" },
    { id: "luxury", label: "Luxury" },
    { id: "sports", label: "Sports" },
    { id: "supercar", label: "Supercar" },
    { id: "compact", label: "Compact" },
    { id: "van", label: "Van" },
    { id: "pickup", label: "Pickup" },
  ]

  const fuelTypes = [
    { id: "all", label: "All Fuel Types" },
    { id: "petrol", label: "Petrol" },
    { id: "diesel", label: "Diesel" },
    { id: "electric", label: "Electric" },
    { id: "hybrid", label: "Hybrid" },
  ]

  const transmissionTypes = [
    { id: "all", label: "All Transmissions" },
    { id: "automatic", label: "Automatic" },
    { id: "manual", label: "Manual" },
  ]

  const seatOptions = [
    { id: 2, label: "2+ seats" },
    { id: 4, label: "4+ seats" },
    { id: 5, label: "5+ seats" },
    { id: 7, label: "7+ seats" },
  ]

  return (
    <div className="w-80 space-y-6">
      {/* Filter Header */}
      <ScrollReveal>
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Settings className="h-5 w-5 text-green-600" />
                <CardTitle className="text-lg font-semibold text-gray-900">Filters</CardTitle>
              </div>
              {hasActiveFilters && (
                <Button
                  onClick={clearAllFilters}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FilterX className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>
      </ScrollReveal>

      {/* Vehicle Type */}
      <ScrollReveal>
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Vehicle Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select vehicle type" />
              </SelectTrigger>
              <SelectContent>
                {vehicleTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Fuel Type */}
      <ScrollReveal delay={50}>
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Fuel Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedFuelType} onValueChange={setSelectedFuelType}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select fuel type" />
              </SelectTrigger>
              <SelectContent>
                {fuelTypes.map((fuel) => (
                  <SelectItem key={fuel.id} value={fuel.id}>
                    {fuel.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Transmission */}
      <ScrollReveal delay={100}>
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Transmission</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedTransmission} onValueChange={setSelectedTransmission}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select transmission" />
              </SelectTrigger>
              <SelectContent>
                {transmissionTypes.map((transmission) => (
                  <SelectItem key={transmission.id} value={transmission.id}>
                    {transmission.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Seating Capacity */}
      <ScrollReveal delay={150}>
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Seating Capacity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {seatOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-3">
                <Checkbox
                  id={option.id.toString()}
                  checked={selectedSeats === option.id}
                  onCheckedChange={(checked) => {
                    setSelectedSeats(checked ? option.id : undefined)
                  }}
                  className="border-gray-300 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                />
                <Label htmlFor={option.id.toString()} className="text-sm font-medium cursor-pointer text-gray-700">
                  {option.label}
                </Label>
              </div>
            ))}
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Price Range */}
      <ScrollReveal delay={200}>
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Price Range</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-between text-sm text-gray-600">
              <span>${priceRange[0]}</span>
              <span>${priceRange[1]}</span>
            </div>
            <Slider 
              value={priceRange} 
              onValueChange={setPriceRange} 
              max={500} 
              min={0} 
              step={10} 
              className="w-full" 
            />
            <div className="text-center">
              <p className="text-sm text-gray-600">per day</p>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* AI Suggestions */}
      <ScrollReveal delay={250}>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Settings className="h-4 w-4 text-white" />
              </div>
              <p className="text-sm font-medium text-green-700 mb-1">AI-Powered Filtering</p>
              <p className="text-xs text-green-600">Smart recommendations based on your preferences</p>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  )
}
