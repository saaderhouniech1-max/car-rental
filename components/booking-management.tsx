"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Calendar, Search, Filter, CheckCircle, XCircle, Clock, MapPin, Eye, Download, RefreshCw } from "lucide-react"
import Image from "next/image"

export function BookingManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const bookings = [
    {
      id: "BK001",
      customer: {
        name: "John Doe",
        email: "john@example.com",
        avatar: "/placeholder.svg?height=40&width=40&text=JD",
      },
      car: {
        name: "BMW 3 Series",
        model: "2024",
        image: "/images/BMW 3 Series.jpg",
      },
      dates: {
        pickup: "2024-03-15",
        return: "2024-03-18",
        duration: "3 days",
      },
      location: {
        pickup: "Downtown Hub",
        return: "Airport Terminal",
      },
      amount: 267,
      status: "pending",
      createdAt: "2024-03-10",
      paymentStatus: "pending",
    },
    {
      id: "BK002",
      customer: {
        name: "Sarah Smith",
        email: "sarah@example.com",
        avatar: "/placeholder.svg?height=40&width=40&text=SS",
      },
      car: {
        name: "Mercedes C-Class",
        model: "2024",
        image: "/images/Mercedes C-Class.webp",
      },
      dates: {
        pickup: "2024-03-12",
        return: "2024-03-14",
        duration: "2 days",
      },
      location: {
        pickup: "Mall Location",
        return: "Mall Location",
      },
      amount: 190,
      status: "confirmed",
      createdAt: "2024-03-08",
      paymentStatus: "paid",
    },
    {
      id: "BK003",
      customer: {
        name: "Mike Johnson",
        email: "mike@example.com",
        avatar: "/placeholder.svg?height=40&width=40&text=MJ",
      },
      car: {
        name: "Audi A4",
        model: "2024",
        image: "/images/Audi A4.jpg",
      },
      dates: {
        pickup: "2024-03-20",
        return: "2024-03-25",
        duration: "5 days",
      },
      location: {
        pickup: "University Campus",
        return: "University Campus",
      },
      amount: 425,
      status: "active",
      createdAt: "2024-03-05",
      paymentStatus: "paid",
    },
    {
      id: "BK004",
      customer: {
        name: "Emily Davis",
        email: "emily@example.com",
        avatar: "/placeholder.svg?height=40&width=40&text=ED",
      },
      car: {
        name: "Tesla Model 3",
        model: "2024",
        image: "/images/Tesla Model 3.jpg",
      },
      dates: {
        pickup: "2024-03-08",
        return: "2024-03-10",
        duration: "2 days",
      },
      location: {
        pickup: "City Center",
        return: "City Center",
      },
      amount: 220,
      status: "completed",
      createdAt: "2024-03-01",
      paymentStatus: "paid",
    },
    {
      id: "BK005",
      customer: {
        name: "David Wilson",
        email: "david@example.com",
        avatar: "/placeholder.svg?height=40&width=40&text=DW",
      },
      car: {
        name: "Range Rover Sport",
        model: "2024",
        image: "/images/Range Rover Sport.webp",
      },
      dates: {
        pickup: "2024-03-16",
        return: "2024-03-18",
        duration: "2 days",
      },
      location: {
        pickup: "Hotel District",
        return: "Airport Terminal",
      },
      amount: 380,
      status: "cancelled",
      createdAt: "2024-03-12",
      paymentStatus: "refunded",
    },
  ]

  const handleBookingAction = (bookingId: string, action: string) => {
    console.log(`Action: ${action} for booking: ${bookingId}`)
    // Implement booking actions here
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-blue-100 text-blue-800 border-blue-200",
      active: "bg-green-100 text-green-800 border-green-200",
      completed: "bg-gray-100 text-gray-800 border-gray-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    }
    return colors[status as keyof typeof colors] || colors.pending
  }

  const getPaymentBadge = (status: string) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      paid: "bg-green-100 text-green-800 border-green-200",
      refunded: "bg-red-100 text-red-800 border-red-200",
      failed: "bg-red-100 text-red-800 border-red-200",
    }
    return colors[status as keyof typeof colors] || colors.pending
  }

  const statusCounts = {
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    active: bookings.filter((b) => b.status === "active").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-purple-600" />
            <span>Booking Management</span>
          </h2>
          <p className="text-gray-600">Review and manage all booking requests</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" className="border-gray-300 bg-transparent">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" className="border-gray-300 bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Object.entries(statusCounts).map(([status, count], index) => (
          <ScrollReveal key={status} delay={index * 100}>
            <Card
              className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${
                filterStatus === status ? "ring-2 ring-blue-500" : ""
              }`}
              onClick={() => setFilterStatus(status)}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-900 mb-1">{count}</div>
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
                placeholder="Search bookings by ID, customer, or car..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200"
              />
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <Button variant="outline" className="border-gray-300 bg-transparent">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bookings Table */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>All Bookings ({bookings.length})</span>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-600 text-sm font-medium">Live Updates</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Booking ID</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Vehicle</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Dates</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Location</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking, index) => (
                  <ScrollReveal key={booking.id} delay={index * 50}>
                    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-medium text-blue-600">{booking.id}</div>
                        <div className="text-sm text-gray-600">{booking.createdAt}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <Image
                            src={booking.customer.avatar || "/placeholder.svg"}
                            alt={booking.customer.name}
                            width={40}
                            height={40}
                            className="rounded-full"
                          />
                          <div>
                            <p className="font-medium text-gray-900">{booking.customer.name}</p>
                            <p className="text-sm text-gray-600">{booking.customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <Image
                            src={booking.car.image || "/placeholder.svg"}
                            alt={booking.car.name}
                            width={60}
                            height={40}
                            className="rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium text-gray-900">{booking.car.name}</p>
                            <p className="text-sm text-gray-600">{booking.car.model}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-sm">
                          <p className="text-gray-900">Pickup: {booking.dates.pickup}</p>
                          <p className="text-gray-900">Return: {booking.dates.return}</p>
                          <p className="text-gray-600">{booking.dates.duration}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-sm">
                          <div className="flex items-center space-x-1 mb-1">
                            <MapPin className="h-3 w-3 text-green-600" />
                            <span className="text-gray-900">{booking.location.pickup}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-3 w-3 text-red-600" />
                            <span className="text-gray-900">{booking.location.return}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-sm">
                          <p className="text-lg font-bold text-gray-900">${booking.amount}</p>
                          <Badge className={`${getPaymentBadge(booking.paymentStatus)} text-xs`}>
                            {booking.paymentStatus}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge className={`${getStatusBadge(booking.status)} capitalize`}>{booking.status}</Badge>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          {booking.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleBookingAction(booking.id, "approve")}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleBookingAction(booking.id, "reject")}
                                className="bg-red-600 hover:bg-red-700 text-white"
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          {booking.status === "confirmed" && (
                            <Button
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, "start")}
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              <Clock className="h-3 w-3 mr-1" />
                              Start Rental
                            </Button>
                          )}
                          {booking.status === "active" && (
                            <Button
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, "complete")}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Complete
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBookingAction(booking.id, "view")}
                            className="border-gray-300"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </div>
                      </td>
                    </tr>
                  </ScrollReveal>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
