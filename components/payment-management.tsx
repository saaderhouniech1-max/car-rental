"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollReveal } from "@/components/scroll-reveal"
import {
  DollarSign,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  RefreshCw,
  Download,
  TrendingUp,
  AlertTriangle,
  Eye,
} from "lucide-react"

export function PaymentManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const payments = [
    {
      id: "PAY001",
      bookingId: "BK001",
      customer: "John Doe",
      amount: 267,
      method: "Credit Card",
      status: "completed",
      date: "2024-03-10",
      transactionId: "txn_1234567890",
      refundable: true,
    },
    {
      id: "PAY002",
      bookingId: "BK002",
      customer: "Sarah Smith",
      amount: 190,
      method: "PayPal",
      status: "pending",
      date: "2024-03-08",
      transactionId: "txn_0987654321",
      refundable: false,
    },
    {
      id: "PAY003",
      bookingId: "BK003",
      customer: "Mike Johnson",
      amount: 425,
      method: "Bank Transfer",
      status: "failed",
      date: "2024-03-05",
      transactionId: "txn_1122334455",
      refundable: false,
    },
    {
      id: "PAY004",
      bookingId: "BK004",
      customer: "Emily Davis",
      amount: 220,
      method: "Credit Card",
      status: "refunded",
      date: "2024-03-01",
      transactionId: "txn_5566778899",
      refundable: false,
    },
  ]

  const handlePaymentAction = (paymentId: string, action: string) => {
    console.log(`Action: ${action} for payment: ${paymentId}`)
    // Implement payment actions here
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      completed: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      failed: "bg-red-100 text-red-800 border-red-200",
      refunded: "bg-blue-100 text-blue-800 border-blue-200",
    }
    return colors[status as keyof typeof colors] || colors.pending
  }

  const totalRevenue = payments.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0)
  const pendingAmount = payments.filter((p) => p.status === "pending").reduce((sum, p) => sum + p.amount, 0)
  const refundedAmount = payments.filter((p) => p.status === "refunded").reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <DollarSign className="h-8 w-8 text-green-600" />
            <span>Payment Management</span>
          </h2>
          <p className="text-gray-600">Monitor and manage all payment transactions</p>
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

      {/* Payment Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <ScrollReveal>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <div className="flex items-center space-x-1 text-sm font-medium text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>+12.5%</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Total Revenue</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-orange-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <div className="flex items-center space-x-1 text-sm font-medium text-yellow-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Pending</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-gray-900">${pendingAmount.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Pending Payments</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <RefreshCw className="h-6 w-6 text-white" />
                </div>
                <div className="flex items-center space-x-1 text-sm font-medium text-blue-600">
                  <RefreshCw className="h-4 w-4" />
                  <span>Refunded</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-gray-900">${refundedAmount.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Total Refunds</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={300}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <CreditCard className="h-6 w-6 text-white" />
                </div>
                <div className="flex items-center space-x-1 text-sm font-medium text-purple-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Success Rate</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-gray-900">94.2%</p>
                <p className="text-sm text-gray-600">Payment Success</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Filters and Search */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search payments by ID, customer, or transaction..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200"
              />
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:border-green-500 focus:ring-green-500"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
              <Button variant="outline" className="border-gray-300 bg-transparent">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Payment Transactions ({payments.length})</span>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-600 text-sm font-medium">Real-time</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Payment ID</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Booking</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Method</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment, index) => (
                  <ScrollReveal key={payment.id} delay={index * 50}>
                    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-medium text-blue-600">{payment.id}</div>
                        <div className="text-sm text-gray-600">{payment.transactionId}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900">{payment.customer}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-purple-600">{payment.bookingId}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-lg font-bold text-gray-900">${payment.amount}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <CreditCard className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-900">{payment.method}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge className={`${getStatusBadge(payment.status)} capitalize`}>{payment.status}</Badge>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-900">{payment.date}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          {payment.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handlePaymentAction(payment.id, "approve")}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handlePaymentAction(payment.id, "decline")}
                                className="bg-red-600 hover:bg-red-700 text-white"
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Decline
                              </Button>
                            </>
                          )}
                          {payment.status === "completed" && payment.refundable && (
                            <Button
                              size="sm"
                              onClick={() => handlePaymentAction(payment.id, "refund")}
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              <RefreshCw className="h-3 w-3 mr-1" />
                              Refund
                            </Button>
                          )}
                          {payment.status === "failed" && (
                            <Button
                              size="sm"
                              onClick={() => handlePaymentAction(payment.id, "retry")}
                              className="bg-yellow-600 hover:bg-yellow-700 text-white"
                            >
                              <RefreshCw className="h-3 w-3 mr-1" />
                              Retry
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePaymentAction(payment.id, "view")}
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
