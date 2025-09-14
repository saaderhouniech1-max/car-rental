"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Bell, BellRing, CheckCircle, Info, Zap, Car, Clock, MapPin, DollarSign, X } from "lucide-react"

export function SmartNotifications() {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "success",
      title: "Booking Confirmed",
      message: "Your Tesla Model S reservation for tomorrow at 2:00 PM is confirmed",
      time: "2 minutes ago",
      icon: CheckCircle,
      color: "green",
      priority: "high",
    },
    {
      id: 2,
      type: "warning",
      title: "Price Alert",
      message: "BMW i8 price dropped by 15% - Book now to save $45",
      time: "5 minutes ago",
      icon: DollarSign,
      color: "yellow",
      priority: "medium",
    },
    {
      id: 3,
      type: "info",
      title: "Vehicle Ready",
      message: "Your Mercedes EQS is charged and ready for pickup at Downtown Hub",
      time: "10 minutes ago",
      icon: Car,
      color: "blue",
      priority: "high",
    },
    {
      id: 4,
      type: "alert",
      title: "Traffic Update",
      message: "Heavy traffic detected on your route. Consider alternative pickup location",
      time: "15 minutes ago",
      icon: MapPin,
      color: "red",
      priority: "medium",
    },
  ])

  const [unreadCount, setUnreadCount] = useState(4)

  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const notificationSettings = [
    { type: "Booking Updates", enabled: true, description: "Confirmation and status changes" },
    { type: "Price Alerts", enabled: true, description: "Price drops and special offers" },
    { type: "Vehicle Ready", enabled: true, description: "Pickup and return notifications" },
    { type: "Traffic Updates", enabled: false, description: "Route and traffic information" },
    { type: "AI Recommendations", enabled: true, description: "Personalized suggestions" },
    { type: "Maintenance Alerts", enabled: false, description: "Vehicle service updates" },
  ]

  return (
    <section className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-full px-6 py-3 mb-6">
            <BellRing className="h-5 w-5 text-blue-400 animate-pulse" />
            <span className="text-blue-400 font-medium">Smart Notification System</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            Intelligent Alerts
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Stay informed with AI-powered notifications that adapt to your preferences and behavior
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Notification Center */}
          <div className="lg:col-span-2">
            <ScrollReveal>
              <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
                <CardContent className="p-0">
                  {/* Header */}
                  <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Bell className="h-6 w-6 text-blue-400" />
                        {unreadCount > 0 && (
                          <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">{unreadCount}</span>
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-white">Notification Center</h3>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge className="bg-blue-500 text-white">{unreadCount} New</Badge>
                      <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white">
                        Mark All Read
                      </Button>
                    </div>
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification, index) => {
                      const Icon = notification.icon
                      return (
                        <div
                          key={notification.id}
                          className="flex items-start space-x-4 p-6 border-b border-white/5 hover:bg-white/5 transition-all group"
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              notification.color === "green"
                                ? "bg-green-500/20"
                                : notification.color === "yellow"
                                  ? "bg-yellow-500/20"
                                  : notification.color === "blue"
                                    ? "bg-blue-500/20"
                                    : "bg-red-500/20"
                            }`}
                          >
                            <Icon
                              className={`h-5 w-5 ${
                                notification.color === "green"
                                  ? "text-green-400"
                                  : notification.color === "yellow"
                                    ? "text-yellow-400"
                                    : notification.color === "blue"
                                      ? "text-blue-400"
                                      : "text-red-400"
                              }`}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="text-white font-medium mb-1">{notification.title}</h4>
                                <p className="text-white/70 text-sm leading-relaxed">{notification.message}</p>
                                <div className="flex items-center space-x-4 mt-2">
                                  <span className="text-white/50 text-xs">{notification.time}</span>
                                  <Badge
                                    variant="outline"
                                    className={`text-xs ${
                                      notification.priority === "high"
                                        ? "border-red-400 text-red-400"
                                        : notification.priority === "medium"
                                          ? "border-yellow-400 text-yellow-400"
                                          : "border-gray-400 text-gray-400"
                                    }`}
                                  >
                                    {notification.priority}
                                  </Badge>
                                </div>
                              </div>

                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeNotification(notification.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-white/60 hover:text-white hover:bg-white/10"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Footer */}
                  <div className="p-6 border-t border-white/10 text-center">
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      View All Notifications
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>

          {/* Notification Settings */}
          <ScrollReveal delay={100}>
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10">
              <CardContent className="p-8">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Smart Settings</h3>
                    <p className="text-white/60 text-sm">AI-powered preferences</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {notificationSettings.map((setting, index) => (
                    <div key={setting.type} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex-1">
                        <p className="text-white font-medium text-sm">{setting.type}</p>
                        <p className="text-white/60 text-xs">{setting.description}</p>
                      </div>
                      <div
                        className={`w-12 h-6 rounded-full transition-all cursor-pointer ${
                          setting.enabled ? "bg-blue-500" : "bg-gray-600"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full transition-all transform ${
                            setting.enabled ? "translate-x-6" : "translate-x-0.5"
                          } mt-0.5`}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* AI Insights */}
                <div className="p-4 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Info className="h-4 w-4 text-blue-400" />
                    <span className="text-blue-400 font-medium text-sm">AI Insight</span>
                  </div>
                  <p className="text-white/80 text-sm">
                    Based on your usage patterns, we've optimized your notification preferences to reduce interruptions
                    during peak hours.
                  </p>
                </div>

                {/* Quick Actions */}
                <div className="mt-6 space-y-3">
                  <Button className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white">
                    <Bell className="mr-2 h-4 w-4" />
                    Test Notifications
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10 bg-transparent"
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    Schedule Quiet Hours
                  </Button>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
