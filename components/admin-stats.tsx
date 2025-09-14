"use client"

import { Card, CardContent } from "@/components/ui/card"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Counter } from "@/components/counter-animation"
import { Users, Car, Calendar, DollarSign, TrendingUp, TrendingDown } from "lucide-react"

export function AdminStats() {
  const stats = [
    {
      title: "Total Users",
      value: 15847,
      change: "+12.5%",
      trend: "up",
      icon: Users,
      color: "from-blue-500 to-cyan-500",
      bgColor: "from-blue-50 to-cyan-50",
    },
    {
      title: "Active Bookings",
      value: 2847,
      change: "+8.2%",
      trend: "up",
      icon: Calendar,
      color: "from-purple-500 to-pink-500",
      bgColor: "from-purple-50 to-pink-50",
    },
    {
      title: "Fleet Size",
      value: 247,
      change: "+3.1%",
      trend: "up",
      icon: Car,
      color: "from-orange-500 to-yellow-500",
      bgColor: "from-orange-50 to-yellow-50",
    },
    {
      title: "Monthly Revenue",
      value: 125000,
      change: "+15.8%",
      trend: "up",
      icon: DollarSign,
      color: "from-green-500 to-emerald-500",
      bgColor: "from-green-50 to-emerald-50",
      prefix: "$",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        const TrendIcon = stat.trend === "up" ? TrendingUp : TrendingDown

        return (
          <ScrollReveal key={stat.title} delay={index * 100}>
            <Card
              className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br ${stat.bgColor}`}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div
                    className={`flex items-center space-x-1 text-sm font-medium ${
                      stat.trend === "up" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    <TrendIcon className="h-4 w-4" />
                    <span>{stat.change}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.prefix && stat.prefix}
                    <Counter end={stat.value} />
                  </p>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                </div>

                {/* Live indicator */}
                <div className="flex items-center space-x-2 mt-4">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-600 text-xs font-medium">LIVE</span>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        )
      })}
    </div>
  )
}
