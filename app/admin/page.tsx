"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollReveal } from "@/components/scroll-reveal"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Users,
  Car,
  Calendar,
  DollarSign,
  Settings,
  Bell,
  Activity,
  Shield,
  Brain,
  Zap,
  AlertTriangle,
  Edit,
  Plus,
} from "lucide-react"

function AdminPage() {
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState("dashboard")
  const [notifications, setNotifications] = useState(0)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalCars: 0,
    totalRevenue: 0,
    pendingBookings: 0,
    activeBookings: 0
  })
  const [recentActivity, setRecentActivity] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage and check authentication
  useEffect(() => {
    const storedUser = localStorage.getItem('nas_laan_user');
    const storedToken = localStorage.getItem('nas_laan_token');
    
    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role === 'ADMIN' || parsedUser.role === 'MODERATOR') {
          setUser(parsedUser);
        } else {
          // Not an admin user, redirect to login
          window.location.href = '/auth/admin';
        }
      } catch (error) {
        console.error('Error parsing stored user:', error);
        window.location.href = '/auth/admin';
      }
    } else {
      // No user data, redirect to login
      window.location.href = '/auth/admin';
    }
  }, []);

  useEffect(() => {
    loadAdminData()
  }, [])

  const loadAdminData = async () => {
    try {
      setIsLoading(true)
      
      // Mock admin statistics
      setStats({
        totalUsers: 1247,
        totalBookings: 3421,
        totalCars: 156,
        totalRevenue: 125430.50,
        pendingBookings: 23,
        activeBookings: 89
      })
      
      // Mock recent activity
      setRecentActivity([
        {
          id: 1,
          type: "booking",
          message: "New booking created by John Doe",
          timestamp: new Date().toISOString(),
          user: "John Doe"
        },
        {
          id: 2,
          type: "payment",
          message: "Payment completed for booking #1234",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          amount: 150.00
        },
        {
          id: 3,
          type: "user",
          message: "New user registered: Jane Smith",
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          user: "Jane Smith"
        }
      ])
      
      setNotifications(5)
    } catch (error) {
      console.error('Failed to load admin data:', error)
      toast.error('Failed to load admin data')
    } finally {
      setIsLoading(false)
    }
  }

  // Check if user has admin privileges
  if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">You don't have permission to access the admin panel.</p>
          <Button onClick={() => window.location.href = '/auth/admin'} className="bg-blue-600 hover:bg-blue-700">
            Go to Admin Login
          </Button>
        </div>
      </div>
    )
  }

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Activity, color: "text-blue-600" },
    { id: "users", label: "User Management", icon: Users, color: "text-green-600" },
    { id: "bookings", label: "Booking Management", icon: Calendar, color: "text-purple-600" },
    { id: "cars", label: "Car Management", icon: Car, color: "text-orange-600" },
    { id: "payments", label: "Payment Management", icon: DollarSign, color: "text-yellow-600" },
    { id: "notifications", label: "Notifications", icon: Bell, color: "text-red-600" },
    { id: "logs", label: "Activity Logs", icon: Shield, color: "text-indigo-600" },
    { id: "settings", label: "System Settings", icon: Settings, color: "text-gray-600" },
  ]

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading admin data...</p>
            {isDevelopment && (
              <p className="text-sm text-blue-600 mt-2">Development Mode - Authentication Bypassed</p>
            )}
          </div>
        </div>
      )
    }

    switch (activeTab) {
      case "dashboard":
        return <AdminDashboard stats={stats} recentActivity={recentActivity} setActiveTab={setActiveTab} />
      case "users":
        return <UserManagement />
      case "bookings":
        return <BookingManagement />
      case "cars":
        return <CarManagement />
      case "payments":
        return <PaymentManagement />
      case "notifications":
        return <NotificationCenter />
      case "logs":
        return <ActivityLogs />
      case "settings":
        return <SystemSettings />
      default:
        return <AdminDashboard stats={stats} recentActivity={recentActivity} setActiveTab={setActiveTab} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
                  <p className="text-sm text-gray-600">Nas Laan AI Management System</p>
                </div>
              </div>
              <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white animate-pulse">
                <Brain className="h-3 w-3 mr-1" />
                AI Active
              </Badge>
              <Badge className="bg-yellow-500 text-white">
                DEMO MODE
              </Badge>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <Input
                  placeholder="Search anything..."
                  className="w-64 bg-gray-50 border-gray-200 focus:border-blue-500"
                />
                <Button size="sm" className="absolute right-1 top-1 bg-blue-600 hover:bg-blue-700">
                  <Zap className="h-4 w-4" />
                </Button>
              </div>

              <div className="relative">
                <Button variant="outline" className="relative bg-transparent">
                  <Bell className="h-5 w-5" />
                  {notifications > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {notifications}
                    </span>
                  )}
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">A</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-gray-600">{user?.role === 'ADMIN' ? 'Administrator' : 'Moderator'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4">
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      activeTab === item.id
                        ? "bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 text-blue-700"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${activeTab === item.id ? "text-blue-600" : item.color}`} />
                    <span className="font-medium">{item.label}</span>
                    {item.id === "notifications" && notifications > 0 && (
                      <Badge className="bg-red-500 text-white text-xs ml-auto">{notifications}</Badge>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">{renderContent()}</div>
      </div>
    </div>
  )
}

// Dashboard Component
function AdminDashboard({ stats, recentActivity, setActiveTab }: { stats: any, recentActivity: any[], setActiveTab: (tab: string) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600">Welcome back! Here's what's happening with your platform.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-600 text-sm font-medium">System Online</span>
        </div>
      </div>

      {/* Admin Statistics */}
      <div className="grid md:grid-cols-4 gap-6 mb-6">
        <ScrollReveal>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.totalUsers.toLocaleString()}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={50}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                  <p className="text-3xl font-bold text-purple-600">{stats.totalBookings.toLocaleString()}</p>
                </div>
                <Calendar className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-yellow-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Cars</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.totalCars.toLocaleString()}</p>
                </div>
                <Car className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={150}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-green-600">${stats.totalRevenue.toLocaleString()}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-4 gap-6">
        <ScrollReveal>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Manage Users</h3>
              <p className="text-gray-600 text-sm mb-4">Add, edit, or remove users</p>
              <Button 
                onClick={() => setActiveTab('users')}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
              >
                Open Users
              </Button>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Bookings</h3>
              <p className="text-gray-600 text-sm mb-4">Review pending bookings</p>
              <Button 
                onClick={() => setActiveTab('bookings')}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                View Bookings
              </Button>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-orange-50 to-yellow-50">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Fleet</h3>
              <p className="text-gray-600 text-sm mb-4">Manage car inventory</p>
              <Button 
                onClick={() => setActiveTab('cars')}
                className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600"
              >
                Manage Fleet
              </Button>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={300}>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Revenue</h3>
              <p className="text-gray-600 text-sm mb-4">Track payments & earnings</p>
              <Button 
                onClick={() => setActiveTab('payments')}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
              >
                View Revenue
              </Button>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <ScrollReveal>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-blue-600" />
                <span>Recent Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.length > 0 ? recentActivity.slice(0, 4).map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.type === "success"
                          ? "bg-green-400"
                          : activity.type === "info"
                            ? "bg-blue-400"
                            : activity.type === "warning"
                              ? "bg-yellow-400"
                              : "bg-red-400"
                      }`}
                    ></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                      <p className="text-xs text-gray-600">
                        {activity.user} • {activity.time}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8">
                    <Activity className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">No recent activity</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span>Pending Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { title: `${stats.pendingBookings} bookings awaiting approval`, priority: "high", count: stats.pendingBookings },
                  { title: "User verification requests", priority: "medium", count: 0 },
                  { title: "Cars need maintenance", priority: "high", count: 0 },
                  { title: "Payment disputes", priority: "low", count: 0 },
                ].filter(item => item.count > 0).map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.priority === "high"
                            ? "bg-red-400"
                            : item.priority === "medium"
                              ? "bg-yellow-400"
                              : "bg-green-400"
                        }`}
                      ></div>
                      <span className="text-sm font-medium text-gray-900">{item.title}</span>
                    </div>
                    <Badge
                      variant="outline"
                      className={`${
                        item.priority === "high"
                          ? "border-red-400 text-red-600"
                          : item.priority === "medium"
                            ? "border-yellow-400 text-yellow-600"
                            : "border-green-400 text-green-600"
                      }`}
                    >
                      {item.count}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  )
}

// Enhanced User Management Component
function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      // Mock user data
      const mockUsers = [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          role: 'USER',
          isActive: true,
          createdAt: '2024-01-15T10:30:00Z',
          lastLogin: '2024-01-20T14:22:00Z'
        },
        {
          id: '2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@example.com',
          role: 'USER',
          isActive: true,
          createdAt: '2024-01-10T09:15:00Z',
          lastLogin: '2024-01-19T16:45:00Z'
        },
        {
          id: '3',
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@naslaan.com',
          role: 'ADMIN',
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          lastLogin: '2024-01-20T15:30:00Z'
        }
      ];
      setUsers(mockUsers);
    } catch (error) {
      console.error('Failed to load users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-100 text-red-800';
      case 'MODERATOR': return 'bg-yellow-100 text-yellow-800';
      case 'USER': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadgeColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-gray-900">User Management</h2>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">User Management</h2>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Users className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="MODERATOR">Moderator</SelectItem>
            <SelectItem value="USER">User</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">User</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Role</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Joined</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user: any) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-white text-sm font-bold">
                            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                          <p className="text-sm text-gray-500">{user.phoneNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-gray-900">{user.email}</p>
                      {user.emailVerified && (
                        <Badge className="bg-green-100 text-green-800 text-xs mt-1">Verified</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={getRoleBadgeColor(user.role)}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={getStatusBadgeColor(user.isActive)}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-gray-900">{new Date(user.createdAt).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-500">
                        Last login: {new Date(user.lastLogin).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No users found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function BookingManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Booking Management</h2>
      </div>
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Booking Management</h3>
            <p className="text-gray-600">Booking management functionality coming soon...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function CarManagement() {
  const [cars, setCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    try {
      setLoading(true);
      // Mock car data
      const mockCars = [
        {
          id: '1',
          brand: 'BMW',
          model: 'X5',
          year: 2023,
          plateNumber: 'ABC-123',
          status: 'available',
          dailyRate: 150,
          location: 'Casablanca',
          createdAt: '2024-01-15T10:30:00Z',
          mileage: 25000,
          averageRating: 4.8,
          totalReviews: 24,
          type: 'SUV',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 5,
          color: 'Black',
          image: '/api/placeholder/300/200'
        },
        {
          id: '2',
          brand: 'Mercedes',
          model: 'C-Class',
          year: 2022,
          plateNumber: 'DEF-456',
          status: 'rented',
          dailyRate: 120,
          location: 'Rabat',
          createdAt: '2024-01-10T09:15:00Z',
          mileage: 18000,
          averageRating: 4.6,
          totalReviews: 18,
          type: 'Sedan',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 5,
          color: 'White',
          image: '/api/placeholder/300/200'
        },
        {
          id: '3',
          brand: 'Audi',
          model: 'A4',
          year: 2023,
          plateNumber: 'GHI-789',
          status: 'maintenance',
          dailyRate: 100,
          location: 'Marrakech',
          createdAt: '2024-01-05T14:20:00Z',
          mileage: 32000,
          averageRating: 4.7,
          totalReviews: 31,
          type: 'Sedan',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 5,
          color: 'Silver',
          image: '/api/placeholder/300/200'
        }
      ];
      setCars(mockCars);
    } catch (error) {
      console.error('Failed to load cars:', error);
      toast.error('Failed to load cars');
    } finally {
      setLoading(false);
    }
  };

  const filteredCars = cars.filter(car => {
    const matchesSearch = car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         car.plateNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || car.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'booked': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'unavailable': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'SUV': return 'bg-purple-100 text-purple-800';
      case 'Sedan': return 'bg-blue-100 text-blue-800';
      case 'Luxury': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-gray-900">Car Management</h2>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading cars...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Car Management</h2>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Car
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search cars by brand, model, or plate number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="booked">Booked</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="unavailable">Unavailable</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Cars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCars.map((car: any) => (
          <Card key={car.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{car.brand} {car.model}</h3>
                  <p className="text-sm text-gray-500">{car.year} • {car.color}</p>
                </div>
                <Badge className={getStatusBadgeColor(car.status)}>
                  {car.status}
                </Badge>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Plate Number:</span>
                  <span className="font-medium">{car.plateNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Daily Rate:</span>
                  <span className="font-medium text-green-600">SAR {car.dailyRate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Mileage:</span>
                  <span className="font-medium">{car.mileage.toLocaleString()} km</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Rating:</span>
                  <span className="font-medium">⭐ {car.averageRating} ({car.totalReviews})</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={getTypeBadgeColor(car.type)} variant="outline">
                  {car.type}
                </Badge>
                <Badge variant="outline">{car.fuelType}</Badge>
                <Badge variant="outline">{car.transmission}</Badge>
                <Badge variant="outline">{car.seats} seats</Badge>
              </div>

              <div className="flex space-x-2">
                <Button size="sm" variant="outline" className="flex-1">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  <Settings className="h-4 w-4 mr-1" />
                  Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCars.length === 0 && (
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No cars found</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function PaymentManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Payment Management</h2>
      </div>
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Payment Management</h3>
            <p className="text-gray-600">Payment management functionality coming soon...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function NotificationCenter() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Notification Center</h2>
      </div>
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Notification Center</h3>
            <p className="text-gray-600">Notification management functionality coming soon...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ActivityLogs() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Activity Logs</h2>
      </div>
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Activity Logs</h3>
            <p className="text-gray-600">Activity log functionality coming soon...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function SystemSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">System Settings</h2>
      </div>
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">System Settings</h3>
            <p className="text-gray-600">System settings functionality coming soon...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminPage
