"use client"

import { ScrollReveal } from "@/components/scroll-reveal"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Car, Truck, Bus, Crown } from "lucide-react"
import { useState } from "react"

export function BookingForm() {
  const [selectedVehicle, setSelectedVehicle] = useState("car")

  const vehicleTypes = [
    { id: "car", label: "Car", icon: Car },
    { id: "van", label: "Van", icon: Truck },
    { id: "minibus", label: "Minibus", icon: Bus },
    { id: "prestige", label: "Prestige", icon: Crown },
  ]

  return (
    <ScrollReveal>
      <Card className="max-w-5xl mx-auto bg-white shadow-2xl border-0">
        <CardContent className="p-8">
          <div className="space-y-8">
            {/* Vehicle Type Selection */}
            <div>
              <Label className="text-lg font-semibold mb-6 block text-gray-900">Select Vehicle Type</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {vehicleTypes.map((type) => {
                  const Icon = type.icon
                  return (
                    <button
                      key={type.id}
                      onClick={() => setSelectedVehicle(type.id)}
                      className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                        selectedVehicle === type.id
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
                      }`}
                    >
                      <Icon className="h-8 w-8 mx-auto mb-3" />
                      <span className="font-medium">{type.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Location and Date Selection */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <Label htmlFor="pickup-location" className="text-base font-medium text-gray-900 mb-2 block">
                    Pickup Location
                  </Label>
                  <Input
                    id="pickup-location"
                    placeholder="Enter pickup location"
                    className="h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                  />
                </div>
                <div>
                  <Label htmlFor="pickup-date" className="text-base font-medium text-gray-900 mb-2 block">
                    Pickup Date & Time
                  </Label>
                  <div className="flex gap-3">
                    <Input
                      id="pickup-date"
                      type="date"
                      defaultValue="2025-07-26"
                      className="h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                    />
                    <Select defaultValue="10:00">
                      <SelectTrigger className="w-32 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600">
                        <SelectValue placeholder="Time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="09:00">09:00</SelectItem>
                        <SelectItem value="10:00">10:00</SelectItem>
                        <SelectItem value="11:00">11:00</SelectItem>
                        <SelectItem value="12:00">12:00</SelectItem>
                        <SelectItem value="13:00">13:00</SelectItem>
                        <SelectItem value="14:00">14:00</SelectItem>
                        <SelectItem value="15:00">15:00</SelectItem>
                        <SelectItem value="16:00">16:00</SelectItem>
                        <SelectItem value="17:00">17:00</SelectItem>
                        <SelectItem value="18:00">18:00</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="dropoff-location" className="text-base font-medium text-gray-900 mb-2 block">
                    Drop-off Location
                  </Label>
                  <Input
                    id="dropoff-location"
                    placeholder="Enter drop-off location"
                    className="h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                  />
                </div>
                <div>
                  <Label htmlFor="return-date" className="text-base font-medium text-gray-900 mb-2 block">
                    Return Date & Time
                  </Label>
                  <div className="flex gap-3">
                    <Input
                      id="return-date"
                      type="date"
                      defaultValue="2025-07-28"
                      className="h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                    />
                    <Select defaultValue="10:00">
                      <SelectTrigger className="w-32 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600">
                        <SelectValue placeholder="Time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="09:00">09:00</SelectItem>
                        <SelectItem value="10:00">10:00</SelectItem>
                        <SelectItem value="11:00">11:00</SelectItem>
                        <SelectItem value="12:00">12:00</SelectItem>
                        <SelectItem value="13:00">13:00</SelectItem>
                        <SelectItem value="14:00">14:00</SelectItem>
                        <SelectItem value="15:00">15:00</SelectItem>
                        <SelectItem value="16:00">16:00</SelectItem>
                        <SelectItem value="17:00">17:00</SelectItem>
                        <SelectItem value="18:00">18:00</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Search Button */}
            <div className="text-center pt-4">
              <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white px-12 py-4 text-lg font-medium">
                Search Available Cars
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </ScrollReveal>
  )
}
