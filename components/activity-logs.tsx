"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollReveal } from "@/components/scroll-reveal"
import {
  Activity,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  AlertTriangle,
  CheckCircle,
  Info,
  User,
  Calendar,
  Clock,
  Shield,
  Database,
  Server,
  Globe,
  Mail,
  Bell,
  Lock,
  Settings,
  Car,
  DollarSign,
  Users,
} from "lucide-react"

export function ActivityLogs() {
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  const activityLogs = [
    {
      id: 1,
      action: "User Login",
      user: "john.doe@example.com",
      timestamp: "2024-01-15 14:30:25",
      ip: "192.168.1.100",
      status: "success",
      category: "authentication",
      details: "Successful login from desktop browser",
    },
    {
      id: 2,
      action: "Booking Created",
      user: "sarah.smith@example.com",
      timestamp: "2024-01-15 14:25:10",
      ip: "192.168.1.101",
      status: "success",
      category: "booking",
      details: "New booking #BK-2024-001 created for Toyota Camry",
    },
    {
      id: 3,
      action: "Payment Processed",
      user: "mike.johnson@example.com",
      timestamp: "2024-01-15 14:20:45",
      ip: "192.168.1.102",
      status: "success",
      category: "payment",
      details: "Payment of $150.00 processed via credit card",
    },
    {
      id: 4,
      action: "Failed Login Attempt",
      user: "unknown@example.com",
      timestamp: "2024-01-15 14:15:30",
      ip: "192.168.1.103",
      status: "error",
      category: "authentication",
      details: "Invalid password attempt",
    },
    {
      id: 5,
      action: "System Backup",
      user: "system",
      timestamp: "2024-01-15 14:00:00",
      ip: "192.168.1.1",
      status: "success",
      category: "system",
      details: "Daily backup completed successfully",
    },
    {
      id: 6,
      action: "Car Maintenance Scheduled",
      user: "admin@naslaan.com",
      timestamp: "2024-01-15 13:45:20",
      ip: "192.168.1.104",
      status: "info",
      category: "maintenance",
      details: "Maintenance scheduled for Honda Civic (ID: CAR-001)",
    },
    {
      id: 7,
      action: "User Registration",
      user: "newuser@example.com",
      timestamp: "2024-01-15 13:30:15",
      ip: "192.168.1.105",
      status: "success",
      category: "user",
      details: "New user account created",
    },
    {
      id: 8,
      action: "Database Query Error",
      user: "system",
      timestamp: "2024-01-15 13:15:45",
      ip: "192.168.1.1",
      status: "error",
      category: "system",
      details: "Timeout error in booking query",
    },
    {
      id: 9,
      action: "Email Notification Sent",
      user: "system",
      timestamp: "2024-01-15 13:00:30",
      ip: "192.168.1.1",
      status: "success",
      category: "notification",
      details: "Booking confirmation sent to user@example.com",
    },
    {
      id: 10,
      action: "Security Alert",
      user: "system",
      timestamp: "2024-01-15 12:45:10",
      ip: "192.168.1.106",
      status: "warning",
      category: "security",
      details: "Multiple failed login attempts detected",
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />
      default:
        return <Info className="h-4 w-4 text-gray-500" />
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "authentication":
        return <Lock className="h-4 w-4" />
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
      case "notification":
        return <Bell className="h-4 w-4" />
      case "security":
        return <Shield className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return <Badge className="bg-green-100 text-green-800">Success</Badge>
      case "error":
        return <Badge className="bg-red-100 text-red-800">Error</Badge>
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>
      case "info":
        return <Badge className="bg-blue-100 text-blue-800">Info</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>
    }
  }

  const filteredLogs = activityLogs.filter(log => {
    const matchesFilter = selectedFilter === "all" || log.category === selectedFilter
    const matchesSearch = log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Activity Logs</h2>
          <p className="text-gray-600">Monitor system activities and user actions in real-time.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-600 text-sm font-medium">Live Monitoring</span>
        </div>
      </div>

      {/* Filters and Search */}
      <ScrollReveal>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search activities, users, or details..."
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
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="authentication">Authentication</SelectItem>
                    <SelectItem value="booking">Booking</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="notification">Notification</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Activity Logs Table */}
      <ScrollReveal delay={100}>
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-blue-600" />
                <span>Recent Activities</span>
              </div>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {filteredLogs.length} entries
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-shrink-0">
                    {getStatusIcon(log.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <h4 className="text-sm font-medium text-gray-900">{log.action}</h4>
                        {getStatusBadge(log.status)}
                        <div className="flex items-center space-x-1 text-xs text-gray-500">
                          {getCategoryIcon(log.category)}
                          <span className="capitalize">{log.category}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>{log.timestamp}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-gray-600 mb-2">
                      <div className="flex items-center space-x-1">
                        <User className="h-3 w-3" />
                        <span>{log.user}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Globe className="h-3 w-3" />
                        <span>{log.ip}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700">{log.details}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Statistics */}
      <ScrollReveal delay={200}>
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Successful Actions</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {activityLogs.filter(log => log.status === "success").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Errors</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {activityLogs.filter(log => log.status === "error").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-orange-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Warnings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {activityLogs.filter(log => log.status === "warning").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {new Set(activityLogs.filter(log => log.user !== "system").map(log => log.user)).size}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollReveal>
    </div>
  )
}
