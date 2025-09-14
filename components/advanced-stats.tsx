"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Counter } from "@/components/counter-animation"
import { Users, Car, Zap, Globe, Brain, Star, Shield, Battery } from "lucide-react"

export function AdvancedStats() {
  const [realTimeData, setRealTimeData] = useState({
    activeUsers: 15847,
    carsRented: 2847,
    aiPredictions: 98.7,
    carbonSaved: 12450,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData((prev) => ({
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 5),
        carsRented: prev.carsRented + Math.floor(Math.random() * 3),
        aiPredictions: Math.min(99.9, prev.aiPredictions + Math.random() * 0.1),
        carbonSaved: prev.carbonSaved + Math.floor(Math.random() * 10),
      }))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const stats = [
    {
      icon: Users,
      label: "Active Neural Users",
      value: realTimeData.activeUsers,
      suffix: "",
      color: "from-cyan-500 to-blue-500",
      description: "Real-time connected users",
    },
    {
      icon: Car,
      label: "Quantum Bookings",
      value: realTimeData.carsRented,
      suffix: "",
      color: "from-purple-500 to-pink-500",
      description: "Today's reservations",
    },
    {
      icon: Brain,
      label: "AI Accuracy",
      value: realTimeData.aiPredictions,
      suffix: "%",
      color: "from-green-500 to-teal-500",
      description: "Prediction precision",
    },
    {
      icon: Globe,
      label: "Carbon Offset",
      value: realTimeData.carbonSaved,
      suffix: "kg",
      color: "from-yellow-500 to-orange-500",
      description: "CO₂ saved this month",
    },
  ]

  const achievements = [
    { icon: Star, title: "5-Star AI Rating", desc: "Customer satisfaction" },
    { icon: Shield, title: "Quantum Security", desc: "Zero data breaches" },
    { icon: Zap, title: "Lightning Fast", desc: "2.3s avg response" },
    { icon: Battery, title: "99.9% Uptime", desc: "System reliability" },
  ]

  return (
    <section className="relative z-10 py-20 bg-gradient-to-r from-purple-900/20 to-cyan-900/20">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Neural Network Analytics
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Real-time insights powered by quantum computing and AI algorithms
          </p>
        </ScrollReveal>

        {/* Main Stats */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <ScrollReveal key={stat.label} delay={index * 100}>
                <Card className="bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all duration-500 group">
                  <CardContent className="p-8 text-center">
                    <div
                      className={`w-16 h-16 bg-gradient-to-r ${stat.color} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <div className="text-4xl font-bold text-white mb-2">
                      <Counter end={stat.value} suffix={stat.suffix} />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{stat.label}</h3>
                    <p className="text-white/60 text-sm">{stat.description}</p>

                    {/* Live indicator */}
                    <div className="flex items-center justify-center space-x-2 mt-4">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-green-400 text-xs font-medium">LIVE</span>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            )
          })}
        </div>

        {/* Achievements */}
        <ScrollReveal>
          <Card className="bg-black/30 backdrop-blur-xl border border-white/20">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-white text-center mb-8">Platform Achievements</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {achievements.map((achievement, index) => {
                  const Icon = achievement.icon
                  return (
                    <div key={achievement.title} className="text-center group">
                      <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-lg font-bold text-white mb-2">{achievement.title}</h4>
                      <p className="text-white/60 text-sm">{achievement.desc}</p>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Performance Chart */}
        <ScrollReveal className="mt-16">
          <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-white">Neural Performance</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
                    <span className="text-white/60 text-sm">AI Efficiency</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                    <span className="text-white/60 text-sm">User Satisfaction</span>
                  </div>
                </div>
              </div>

              {/* Simulated Chart */}
              <div className="h-64 relative bg-gradient-to-t from-gray-900/50 to-transparent rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-end justify-around p-4">
                  {[85, 92, 88, 95, 91, 97, 94, 98].map((height, index) => (
                    <div key={index} className="flex flex-col items-center space-y-2">
                      <div
                        className="w-8 bg-gradient-to-t from-cyan-500 to-purple-500 rounded-t transition-all duration-1000 hover:from-cyan-400 hover:to-purple-400"
                        style={{ height: `${height}%` }}
                      ></div>
                      <span className="text-white/60 text-xs">W{index + 1}</span>
                    </div>
                  ))}
                </div>

                {/* Animated Grid */}
                <div className="absolute inset-0 opacity-20">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-full border-t border-white/10"
                      style={{ top: `${i * 12.5}%` }}
                    ></div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}
