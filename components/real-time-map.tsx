"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollReveal } from "@/components/scroll-reveal"
import { MapPin, Navigation, Satellite, Target, Radar } from "lucide-react"

export function RealTimeMap() {
  const [activeVehicles, setActiveVehicles] = useState(247)
  const [selectedLocation, setSelectedLocation] = useState("downtown")

  const locations = [
    { id: "downtown", name: "Downtown", vehicles: 45, distance: "0.2 km" },
    { id: "airport", name: "Airport", vehicles: 32, distance: "12.5 km" },
    { id: "mall", name: "Shopping Mall", vehicles: 28, distance: "3.8 km" },
    { id: "university", name: "University", vehicles: 19, distance: "7.2 km" },
  ]

  const vehicles = [
    { id: 1, type: "Tesla Model 3", status: "available", battery: 95, x: 25, y: 30 },
    { id: 2, type: "BMW i4", status: "charging", battery: 78, x: 60, y: 45 },
    { id: 3, type: "Mercedes EQS", status: "available", battery: 88, x: 40, y: 60 },
    { id: 4, type: "Audi e-tron", status: "booked", battery: 92, x: 75, y: 25 },
    { id: 5, type: "Porsche Taycan", status: "available", battery: 85, x: 30, y: 75 },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveVehicles((prev) => prev + Math.floor(Math.random() * 3) - 1)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Map Controls */}
      <div className="space-y-6">
        <ScrollReveal>
          <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl flex items-center justify-center">
                  <Satellite className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Quantum Tracking</h3>
                  <p className="text-white/60 text-sm">Real-time vehicle monitoring</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Active Vehicles</span>
                  <Badge className="bg-green-500 text-white animate-pulse">{activeVehicles}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Network Status</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-400 text-sm">Online</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Signal Strength</span>
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-1 bg-cyan-400 rounded-full" style={{ height: `${(i + 1) * 4}px` }} />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-white mb-4">Nearby Locations</h3>
              <div className="space-y-3">
                {locations.map((location) => (
                  <div
                    key={location.id}
                    onClick={() => setSelectedLocation(location.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedLocation === location.id
                        ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400"
                        : "bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5 text-cyan-400" />
                        <div>
                          <p className="text-white font-medium">{location.name}</p>
                          <p className="text-white/60 text-sm">{location.distance}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="border-green-400 text-green-400">
                        {location.vehicles}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Interactive Map */}
      <div className="lg:col-span-2">
        <ScrollReveal>
          <Card className="bg-black/30 backdrop-blur-xl border border-white/20">
            <CardContent className="p-0">
              {/* Map Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <div className="flex items-center space-x-4">
                  <Badge className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white">Neural Map Active</Badge>
                  <div className="flex items-center space-x-2">
                    <Radar className="h-5 w-5 text-green-400 animate-spin" />
                    <span className="text-white/60 text-sm">Scanning...</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white">
                    <Navigation className="h-4 w-4 mr-2" />
                    Navigate
                  </Button>
                  <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white">
                    <Target className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Map Viewport */}
              <div className="relative h-96 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 overflow-hidden">
                {/* Grid Pattern */}
                <div className="absolute inset-0 opacity-20">
                  <div className="grid grid-cols-10 grid-rows-10 h-full w-full">
                    {[...Array(100)].map((_, i) => (
                      <div key={i} className="border border-cyan-400/20"></div>
                    ))}
                  </div>
                </div>

                {/* Vehicles */}
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                    style={{ left: `${vehicle.x}%`, top: `${vehicle.y}%` }}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        vehicle.status === "available"
                          ? "bg-green-400 border-green-300 animate-pulse"
                          : vehicle.status === "charging"
                            ? "bg-yellow-400 border-yellow-300"
                            : "bg-red-400 border-red-300"
                      }`}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 rounded px-2 py-1 text-xs text-white whitespace-nowrap">
                        {vehicle.type} - {vehicle.battery}%
                      </div>
                    </div>
                  </div>
                ))}

                {/* Scanning Animation */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse"></div>
                  <div
                    className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent animate-pulse"
                    style={{ animationDelay: "1s" }}
                  ></div>
                </div>

                {/* Location Markers */}
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-black/50 rounded-lg px-3 py-2">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  <span className="text-white text-sm">Downtown Hub</span>
                </div>
              </div>

              {/* Map Footer */}
              <div className="p-6 border-t border-white/10">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-400">45</div>
                    <div className="text-white/60 text-sm">Available</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400">12</div>
                    <div className="text-white/60 text-sm">Charging</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-400">8</div>
                    <div className="text-white/60 text-sm">In Use</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  )
}
