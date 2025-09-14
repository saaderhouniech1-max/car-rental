"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollReveal } from "@/components/scroll-reveal"
import {
  Users,
  Search,
  Plus,
  Edit,
  Shield,
  Crown,
  User,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Filter,
  Download,
  MoreHorizontal,
} from "lucide-react"
import Image from "next/image"

export function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [filterRole, setFilterRole] = useState("all")

  const users = [
    {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      phone: "+1 234 567 8900",
      role: "customer",
      status: "active",
      joinDate: "2024-01-15",
      totalBookings: 12,
      totalSpent: 2450,
      avatar: "/placeholder.svg?height=40&width=40&text=JD",
      lastActive: "2 hours ago",
      verified: true,
    },
    {
      id: "2",
      name: "Sarah Smith",
      email: "sarah@example.com",
      phone: "+1 234 567 8901",
      role: "premium",
      status: "active",
      joinDate: "2024-02-20",
      totalBookings: 25,
      totalSpent: 5200,
      avatar: "/placeholder.svg?height=40&width=40&text=SS",
      lastActive: "1 day ago",
      verified: true,
    },
    {
      id: "3",
      name: "Mike Johnson",
      email: "mike@example.com",
      phone: "+1 234 567 8902",
      role: "admin",
      status: "active",
      joinDate: "2023-12-10",
      totalBookings: 0,
      totalSpent: 0,
      avatar: "/placeholder.svg?height=40&width=40&text=MJ",
      lastActive: "Online",
      verified: true,
    },
    {
      id: "4",
      name: "Emily Davis",
      email: "emily@example.com",
      phone: "+1 234 567 8903",
      role: "customer",
      status: "pending",
      joinDate: "2024-03-01",
      totalBookings: 0,
      totalSpent: 0,
      avatar: "/placeholder.svg?height=40&width=40&text=ED",
      lastActive: "5 minutes ago",
      verified: false,
    },
    {
      id: "5",
      name: "David Wilson",
      email: "david@example.com",
      phone: "+1 234 567 8904",
      role: "customer",
      status: "suspended",
      joinDate: "2024-01-30",
      totalBookings: 8,
      totalSpent: 1200,
      avatar: "/placeholder.svg?height=40&width=40&text=DW",
      lastActive: "1 week ago",
      verified: true,
    },
  ]

  const handleUserAction = (userId: string, action: string) => {
    console.log(`Action: ${action} for user: ${userId}`)
    // Implement user actions here
  }

  const handleBulkAction = (action: string) => {
    console.log(`Bulk action: ${action} for users:`, selectedUsers)
    // Implement bulk actions here
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="h-4 w-4 text-red-600" />
      case "premium":
        return <Crown className="h-4 w-4 text-yellow-600" />
      default:
        return <User className="h-4 w-4 text-blue-600" />
    }
  }

  const getRoleBadge = (role: string) => {
    const colors = {
      admin: "bg-red-100 text-red-800 border-red-200",
      premium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      customer: "bg-blue-100 text-blue-800 border-blue-200",
    }
    return colors[role as keyof typeof colors] || colors.customer
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      active: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      suspended: "bg-red-100 text-red-800 border-red-200",
    }
    return colors[status as keyof typeof colors] || colors.active
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-600" />
            <span>User Management</span>
          </h2>
          <p className="text-gray-600">Manage users, roles, and permissions</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" className="border-gray-300 bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search users by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200"
              />
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="premium">Premium</option>
                <option value="customer">Customer</option>
              </select>
              <Button variant="outline" className="border-gray-300 bg-transparent">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-blue-800 font-medium">{selectedUsers.length} user(s) selected</span>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    onClick={() => handleBulkAction("approve")}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                  <Button size="sm" onClick={() => handleBulkAction("suspend")} className="bg-red-600 hover:bg-red-700">
                    <XCircle className="h-4 w-4 mr-1" />
                    Suspend
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleBulkAction("promote")}
                    className="bg-yellow-600 hover:bg-yellow-700"
                  >
                    <ArrowUp className="h-4 w-4 mr-1" />
                    Promote
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>All Users ({users.length})</span>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-600 text-sm font-medium">Live Data</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-4">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(users.map((u) => u.id))
                        } else {
                          setSelectedUsers([])
                        }
                      }}
                    />
                  </th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">User</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Role</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Activity</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Stats</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <ScrollReveal key={user.id} delay={index * 50}>
                    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUsers([...selectedUsers, user.id])
                            } else {
                              setSelectedUsers(selectedUsers.filter((id) => id !== user.id))
                            }
                          }}
                        />
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <Image
                              src={user.avatar || "/placeholder.svg"}
                              alt={user.name}
                              width={40}
                              height={40}
                              className="rounded-full"
                            />
                            {user.verified && (
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                                <CheckCircle className="h-3 w-3 text-white" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Mail className="h-3 w-3" />
                              <span>{user.email}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Phone className="h-3 w-3" />
                              <span>{user.phone}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          {getRoleIcon(user.role)}
                          <Badge className={`${getRoleBadge(user.role)} capitalize`}>{user.role}</Badge>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge className={`${getStatusBadge(user.status)} capitalize`}>{user.status}</Badge>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-sm">
                          <p className="text-gray-900">Last active:</p>
                          <p className="text-gray-600">{user.lastActive}</p>
                          <p className="text-gray-600">Joined: {user.joinDate}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-sm">
                          <p className="text-gray-900">{user.totalBookings} bookings</p>
                          <p className="text-green-600 font-medium">${user.totalSpent} spent</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          {user.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleUserAction(user.id, "approve")}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleUserAction(user.id, "reject")}
                                className="bg-red-600 hover:bg-red-700 text-white"
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          {user.status === "active" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUserAction(user.id, "edit")}
                                className="border-gray-300"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Button>
                              {user.role === "customer" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleUserAction(user.id, "promote")}
                                  className="bg-yellow-600 hover:bg-yellow-700 text-white"
                                >
                                  <ArrowUp className="h-3 w-3 mr-1" />
                                  Promote
                                </Button>
                              )}
                              {user.role === "premium" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleUserAction(user.id, "demote")}
                                  className="bg-orange-600 hover:bg-orange-700 text-white"
                                >
                                  <ArrowDown className="h-3 w-3 mr-1" />
                                  Demote
                                </Button>
                              )}
                            </>
                          )}
                          {user.status === "suspended" && (
                            <Button
                              size="sm"
                              onClick={() => handleUserAction(user.id, "reactivate")}
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Reactivate
                            </Button>
                          )}
                          <Button size="sm" variant="outline" className="border-gray-300 bg-transparent">
                            <MoreHorizontal className="h-3 w-3" />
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
