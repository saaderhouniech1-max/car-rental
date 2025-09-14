"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollReveal } from "@/components/scroll-reveal"
import {
  Car,
  Search,
  Plus,
  Edit,
  Eye,
  Settings,
  Wrench,
  Battery,
  Fuel,
  Users,
  Filter,
  Download,
  Upload,
} from "lucide-react"
import Image from "next/image"

export function CarManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const cars = [
    {
      id: "CAR001",
      name: "BMW 3 Series",
      model: "2024",
      category: "Luxury Sedan",
      image: "/images/BMW 3 Series.jpg",
      status: "available",
      location: "Downtown Hub",
      pricePerDay: 89,
      features: ["Automatic", "GPS", "Bluetooth", "AC"],
      specs: {
        seats: 5,
        doors: 4,
        fuel: "Petrol",
        transmission: "Automatic",
      },
      maintenance: {
        lastService: "2024-02-15",
        nextService: "2024-05-15",
        mileage: 15420,
      },
      bookings: {
        total: 45,
        thisMonth: 8,
        revenue: 4005,
      },
      rating: 4.8,
      reviews: 23,
    },
    {
      id: "CAR002",
      name: "Tesla Model 3",
      model: "2024",
      category: "Electric Sedan",
      image: "/images/Tesla Model 3.jpg",
      status: "rented",
      location: "Airport Terminal",
      pricePerDay: 110,
      features: ["Autopilot", "Supercharging", "Premium Audio", "Glass Roof"],
      specs: {
        seats: 5,
        doors: 4,
        fuel: "Electric",
        transmission: "Automatic",
      },
      maintenance: {
        lastService: "2024-01-20",
        nextService: "2024-07-20",
        mileage: 8750,
      },
      bookings: {
        total: 62,
        thisMonth: 12,
        revenue: 6820,
      },
      rating: 4.9,
      reviews: 31,
    },
    {
      id: "CAR003",
      name: "Mercedes C-Class",
      model: "2024",
      category: "Executive Car",
      image: "/images/Mercedes C-Class.webp",
      status: "maintenance",
      location: "Service Center",
      pricePerDay: 95,
      features: ["Leather Interior", "Sunroof", "Advanced Safety", "Premium Sound"],
      specs: {
        seats: 5,
        doors: 4,
        fuel: "Petrol",
        transmission: "Automatic",
      },
      maintenance: {
        lastService: "2024-03-01",
        nextService: "2024-06-01",
        mileage: 22100,
      },
      bookings: {
        total: 38,
        thisMonth: 5,
        revenue: 3610,
      },
      rating: 4.7,
      reviews: 19,
    },
    {
      id: "CAR004",
      name: "Range Rover Sport",
      model: "2024",
      category: "Luxury SUV",
      image: "/images/Range Rover Sport.webp",
      status: "available",
      location: "Mall Location",
      pricePerDay: 180,
      features: ["4WD", "Terrain Response", "Luxury Interior", "Panoramic Roof"],
      specs: {
        seats: 7,
        doors: 5,
        fuel: "Petrol",
        transmission: "Automatic",
      },
      maintenance: {
        lastService: "2024-02-28",
        nextService: "2024-05-28",
        mileage: 18900,
      },
      bookings: {
        total: 29,
        thisMonth: 6,
        revenue: 5220,
      },
      rating: 4.6,
      reviews: 15,
    },
    {
      id: "CAR005",
      name: "Audi A4",
      model: "2024",
      category: "Premium Sedan",
      image: "/images/Audi A4.jpg",
      status: "unavailable",
      location: "Repair Shop",
      pricePerDay: 85,
      features: ["Quattro AWD", "Virtual Cockpit", "Premium Sound", "LED Lights"],
      specs: {
        seats: 5,
        doors: 4,
        fuel: "Petrol",
        transmission: "Automatic",
      },
      maintenance: {
        lastService: "2024-03-05",
        nextService: "2024-06-05",
        mileage: 19750,
      },
      bookings: {
        total: 33,
        thisMonth: 3,
        revenue: 2805,
      },
      rating: 4.5,
      reviews: 17,
    },
  ]

  const handleCarAction = (carId: string, action: string) => {
    console.log(`Action: ${action} for car: ${carId}`)
    // Implement car actions here
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      available: "bg-green-100 text-green-800 border-green-200",
      rented: "bg-blue-100 text-blue-800 border-blue-200",
      maintenance: "bg-yellow-100 text-yellow-800 border-yellow-200",
      unavailable: "bg-red-100 text-red-800 border-red-200",
    }
    return colors[status as keyof typeof colors] || colors.available
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available":
        return <Car className="h-4 w-4 text-green-600" />
      case "rented":
        return <Users className="h-4 w-4 text-blue-600" />
      case "maintenance":
        return <Wrench className="h-4 w-4 text-yellow-600" />
      case "unavailable":
        return <Settings className="h-4 w-4 text-red-600" />
      default:
        return <Car className="h-4 w-4 text-gray-600" />
    }
  }

  const statusCounts = {
    available: cars.filter((c) => c.status === "available").length,
    rented: cars.filter((c) => c.status === "rented").length,
    maintenance: cars.filter((c) => c.status === "maintenance").length,
    unavailable: cars.filter((c) => c.status === "unavailable").length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <Car className="h-8 w-8 text-orange-600" />
            <span>Car Management</span>
          </h2>
          <p className="text-gray-600">Manage your fleet inventory and maintenance</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" className="border-gray-300 bg-transparent">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" className="border-gray-300 bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Car
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusCounts).map(([status, count], index) => (
          <ScrollReveal key={status} delay={index * 100}>
            <Card
              className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${
                filterStatus === status ? "ring-2 ring-orange-500" : ""
              }`}
              onClick={() => setFilterStatus(status)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  {getStatusIcon(status)}
                  <div className="text-2xl font-bold text-gray-900">{count}</div>
                </div>
                <div className={`text-sm font-medium capitalize ${getStatusBadge(status).split(" ")[1]}`}>{status}</div>
              </CardContent>
            </Card>
          </ScrollReveal>
        ))}
      </div>

      {/* Filters and Search */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search cars by name, model, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200"
              />
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:border-orange-500 focus:ring-orange-500"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="rented">Rented</option>
                <option value="maintenance">Maintenance</option>
                <option value="unavailable">Unavailable</option>
              </select>
              <Button variant="outline" className="border-gray-300 bg-transparent">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cars Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map((car, index) => (
          <ScrollReveal key={car.id} delay={index * 100}>
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div className="relative">
                <Image
                  src={car.image || "/placeholder.svg"}
                  alt={car.name}
                  width={200}
                  height={120}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 right-4">
                  <Badge className={`${getStatusBadge(car.status)} capitalize`}>{car.status}</Badge>
                </div>
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1">
                  <span className="text-xs font-medium text-gray-700">{car.id}</span>
                </div>
              </div>

              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{car.name}</h3>
                  <p className="text-gray-600">
                    {car.model} • {car.category}
                  </p>
                  <p className="text-sm text-gray-500 flex items-center mt-1">
                    <Car className="h-3 w-3 mr-1" />
                    {car.location}
                  </p>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{car.specs.seats} seats</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Fuel className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{car.specs.fuel}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Settings className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{car.specs.transmission}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Battery className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{car.maintenance.mileage} mi</span>
                  </div>
                </div>

                {/* Performance Stats */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="grid grid-cols-3 gap-3 text-center text-sm">
                    <div>
                      <div className="font-bold text-gray-900">{car.bookings.thisMonth}</div>
                      <div className="text-gray-600">This Month</div>
                    </div>
                    <div>
                      <div className="font-bold text-green-600">${car.bookings.revenue}</div>
                      <div className="text-gray-600">Revenue</div>
                    </div>
                    <div>
                      <div className="font-bold text-yellow-600">{car.rating}★</div>
                      <div className="text-gray-600">{car.reviews} reviews</div>
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-2xl font-bold text-gray-900">${car.pricePerDay}</span>
                    <span className="text-gray-600 text-sm ml-1">per day</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Next Service:</p>
                    <p className="text-sm font-medium text-gray-900">{car.maintenance.nextService}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCarAction(car.id, "view")}
                    className="flex-1 border-gray-300"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCarAction(car.id, "edit")}
                    className="flex-1 border-gray-300"
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  {car.status === "available" && (
                    <Button
                      size="sm"
                      onClick={() => handleCarAction(car.id, "maintenance")}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white"
                    >
                      <Wrench className="h-3 w-3" />
                    </Button>
                  )}
                  {car.status === "maintenance" && (
                    <Button
                      size="sm"
                      onClick={() => handleCarAction(car.id, "activate")}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Car className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        ))}
      </div>
    </div>
  )
}
