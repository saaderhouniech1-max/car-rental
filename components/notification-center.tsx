"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollReveal } from "@/components/scroll-reveal"
import {
  Bell,
  Search,
  Filter,
  Settings,
  Send,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Info,
  X,
  Mail,
  MessageSquare,
  Zap,
  Shield,
  Users,
  Calendar,
  DollarSign,
  Car,
  Server,
  Database,
  Globe,
  Clock,
  Star,
  Archive,
  RefreshCw,
  Download,
} from "lucide-react"

export function NotificationCenter() {
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New Booking Request",
      message: "Sarah Smith has requested to book Toyota Camry for tomorrow",
      type: "booking",
      priority: "high",
      status: "unread",
      timestamp: "2024-01-15 14:30:25",
      user: "sarah.smith@example.com",
      read: false,
    },
    {
      id: 2,
      title: "Payment Processed",
      message: "Payment of $150.00 has been successfully processed for booking #BK-2024-001",
      type: "payment",
      priority: "medium",
      status: "read",
      timestamp: "2024-01-15 14:25:10",
      user: "mike.johnson@example.com",
      read: true,
    },
    {
      id: 3,
      title: "System Maintenance",
      message: "Scheduled maintenance will begin in 30 minutes. Expected downtime: 15 minutes",
      type: "system",
      priority: "high",
      status: "unread",
      timestamp: "2024-01-15 14:20:45",
      user: "system",
      read: false,
    },
    {
      id: 4,
      title: "New User Registration",
      message: "New user account created for john.doe@example.com",
      type: "user",
      priority: "low",
      status: "read",
      timestamp: "2024-01-15 14:15:30",
      user: "john.doe@example.com",
      read: true,
    },
    {
      id: 5,
      title: "Car Maintenance Due",
      message: "Honda Civic (ID: CAR-001) requires scheduled maintenance",
      type: "maintenance",
      priority: "medium",
      status: "unread",
      timestamp: "2024-01-15 14:10:15",
      user: "system",
      read: false,
    },
    {
      id: 6,
      title: "Security Alert",
      message: "Multiple failed login attempts detected from IP 192.168.1.103",
      type: "security",
      priority: "high",
      status: "unread",
      timestamp: "2024-01-15 14:05:00",
      user: "system",
      read: false,
    },
    {
      id: 7,
      title: "Revenue Milestone",
      message: "Monthly revenue target of $50,000 has been achieved!",
      type: "revenue",
      priority: "medium",
      status: "read",
      timestamp: "2024-01-15 14:00:00",
      user: "system",
      read: true,
    },
    {
      id: 8,
      title: "Database Backup",
      message: "Daily database backup completed successfully",
      type: "system",
      priority: "low",
      status: "read",
      timestamp: "2024-01-15 13:55:30",
      user: "system",
      read: true,
    },
  ])

  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    bookingAlerts: true,
    paymentAlerts: true,
    systemAlerts: true,
    securityAlerts: true,
    maintenanceAlerts: true,
  })

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "booking":
        return <Calendar className="h-4 w-4" />
      case "payment":
        return <DollarSign className="h-4 w-4" />
      case "system":
        return <Server className="h-4 w-4" />
      case "user":
        return <Users className="h-4 w-4" />
      case "maintenance":
        return <Car className="h-4 w-4" />
      case "security":
        return <Shield className="h-4 w-4" />
      case "revenue":
        return <DollarSign className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge className="bg-red-100 text-red-800">High</Badge>
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
      case "low":
        return <Badge className="bg-green-100 text-green-800">Low</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "booking":
        return <Badge className="bg-blue-100 text-blue-800">Booking</Badge>
      case "payment":
        return <Badge className="bg-green-100 text-green-800">Payment</Badge>
      case "system":
        return <Badge className="bg-purple-100 text-purple-800">System</Badge>
      case "user":
        return <Badge className="bg-orange-100 text-orange-800">User</Badge>
      case "maintenance":
        return <Badge className="bg-yellow-100 text-yellow-800">Maintenance</Badge>
      case "security":
        return <Badge className="bg-red-100 text-red-800">Security</Badge>
      case "revenue":
        return <Badge className="bg-emerald-100 text-emerald-800">Revenue</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">Other</Badge>
    }
  }

  const markAsRead = (id: number) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true, status: "read" } : notification
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true, status: "read" }))
    )
  }

  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }

  const filteredNotifications = notifications.filter(notification => {
    const matchesFilter = selectedFilter === "all" || notification.type === selectedFilter
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Notification Center</h2>
          <p className="text-gray-600">Manage and monitor all system notifications and alerts.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-600 text-sm font-medium">Real-time Updates</span>
        </div>
      </div>

      {/* Quick Stats */}
      <ScrollReveal>
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                  <Bell className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Unread</p>
                  <p className="text-2xl font-bold text-gray-900">{unreadCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {notifications.filter(n => n.type === "booking").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payments</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {notifications.filter(n => n.type === "payment").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Security</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {notifications.filter(n => n.type === "security").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollReveal>

      {/* Filters and Actions */}
      <ScrollReveal delay={100}>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search notifications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                  <SelectTrigger className="w-48">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="booking">Booking</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={markAllAsRead}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark All Read
                </Button>
                <Button variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Notifications List */}
        <div className="lg:col-span-2">
          <ScrollReveal delay={200}>
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bell className="h-5 w-5 text-blue-600" />
                    <span>Recent Notifications</span>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {filteredNotifications.length} notifications
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 rounded-lg border transition-all duration-200 ${
                        notification.read
                          ? "bg-gray-50 border-gray-200"
                          : "bg-blue-50 border-blue-200 shadow-sm"
                      }`}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          {getTypeIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-3">
                              <h4 className={`text-sm font-medium ${
                                notification.read ? "text-gray-700" : "text-gray-900"
                              }`}>
                                {notification.title}
                              </h4>
                              {getPriorityBadge(notification.priority)}
                              {getTypeBadge(notification.type)}
                            </div>
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{notification.timestamp}</span>
                            </div>
                          </div>
                          <p className={`text-sm mb-2 ${
                            notification.read ? "text-gray-600" : "text-gray-700"
                          }`}>
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                              From: {notification.user}
                            </span>
                            <div className="flex items-center space-x-2">
                              {!notification.read && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => markAsRead(notification.id)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteNotification(notification.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>

        {/* Notification Settings */}
        <div>
          <ScrollReveal delay={300}>
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-purple-600" />
                  <span>Notification Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                    <Mail className="h-4 w-4" />
                    <span>Email Notifications</span>
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Booking alerts</span>
                      <Switch
                        checked={settings.bookingAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, bookingAlerts: checked }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Payment alerts</span>
                      <Switch
                        checked={settings.paymentAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, paymentAlerts: checked }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">System alerts</span>
                      <Switch
                        checked={settings.systemAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, systemAlerts: checked }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2 mb-3">
                    <MessageSquare className="h-4 w-4" />
                    <span>SMS Notifications</span>
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Security alerts</span>
                      <Switch
                        checked={settings.securityAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, securityAlerts: checked }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Maintenance alerts</span>
                      <Switch
                        checked={settings.maintenanceAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, maintenanceAlerts: checked }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2 mb-3">
                    <Zap className="h-4 w-4" />
                    <span>Push Notifications</span>
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Enable push notifications</span>
                      <Switch
                        checked={settings.pushNotifications}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, pushNotifications: checked }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    <Send className="h-4 w-4 mr-2" />
                    Send Test Notification
                  </Button>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>
    </div>
  )
}
