'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { ParallaxSection } from "@/components/parallax-section"
import { ScrollReveal } from "@/components/scroll-reveal"
import { UserSidebar } from "@/components/user-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Calendar, 
  Tag, 
  ShoppingBag, 
  X, 
  Heart, 
  Car, 
  CreditCard,
  Bell,
  TrendingUp,
  Clock,
  MapPin,
  Brain,
  Zap,
  BarChart3,
  Loader2
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useAuth, withAuth } from '@/hooks/use-auth'
import { apiClient, Booking, Car as CarType } from '@/lib/api'
import { toast } from 'sonner'
import { AdvancedPerformanceDashboard } from '@/components/advanced-performance-dashboard'
import { DashboardPerformanceMonitor } from '@/components/dashboard-performance-monitor'

function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recommendedCars, setRecommendedCars] = useState<CarType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    upcomingBookings: 0,
    totalBookings: 0,
    cancelledBookings: 0,
    completedBookings: 0,
  });

  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Load user bookings and AI recommendations in parallel for better performance
      const [userBookings, recommendations] = await Promise.allSettled([
        apiClient.getUserBookings(),
        apiClient.getAIRecommendations().catch(() => []) // Don't fail if AI recommendations fail
      ]);
      
      // Handle bookings
      if (userBookings.status === 'fulfilled') {
        const bookings = userBookings.value;
        setBookings(bookings);
        
        // Calculate stats
        const now = new Date();
        const upcoming = bookings.filter(b => 
          new Date(b.startDate) > now && 
          (b.status === 'CONFIRMED' || b.status === 'PENDING')
        ).length;
        
        const cancelled = bookings.filter(b => b.status === 'CANCELLED').length;
        const completed = bookings.filter(b => b.status === 'COMPLETED').length;
        
        setStats({
          upcomingBookings: upcoming,
          totalBookings: bookings.length,
          cancelledBookings: cancelled,
          completedBookings: completed,
        });
      } else {
        console.error('Failed to load bookings:', userBookings.reason);
        toast.error('Failed to load dashboard data');
      }
      
      // Handle recommendations
      if (recommendations.status === 'fulfilled') {
        setRecommendedCars(recommendations.value.slice(0, 4));
      } else {
        console.error('Failed to load recommendations:', recommendations.reason);
        // Don't show error toast for recommendations as they're not critical
      }
      
    } catch (error: any) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-500 hover:bg-green-600';
      case 'confirmed':
      case 'active':
        return 'bg-blue-500 hover:bg-blue-600';
      case 'pending':
        return 'bg-yellow-500 hover:bg-yellow-600';
      case 'cancelled':
        return 'bg-red-500 hover:bg-red-600';
      default:
        return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  const dashboardStats = useMemo(() => [
    { 
      icon: Calendar, 
      value: stats.upcomingBookings.toString(), 
      label: "Upcoming Bookings", 
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    { 
      icon: ShoppingBag, 
      value: stats.totalBookings.toString(), 
      label: "Total Bookings", 
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    { 
      icon: TrendingUp, 
      value: stats.completedBookings.toString(), 
      label: "Completed", 
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    { 
      icon: X, 
      value: stats.cancelledBookings.toString(), 
      label: "Cancelled", 
      color: "text-red-600",
      bgColor: "bg-red-50"
    },
  ], [stats]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header with skeleton */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 py-20">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-xl rounded-full px-6 py-3 mb-6 animate-pulse">
                <div className="h-5 w-5 bg-white/50 rounded"></div>
                <div className="h-4 w-32 bg-white/50 rounded"></div>
              </div>
              <div className="h-12 w-64 bg-white/30 rounded mx-auto mb-4 animate-pulse"></div>
              <div className="h-6 w-96 bg-white/20 rounded mx-auto animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Main Content with skeleton */}
        <div className="container mx-auto px-4 py-12">
          <div className="flex gap-8">
            {/* Sidebar skeleton */}
            <div className="w-64 bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="h-12 w-12 bg-gray-200 rounded-full animate-pulse"></div>
                <div>
                  <div className="h-4 w-24 bg-gray-200 rounded mb-2 animate-pulse"></div>
                  <div className="h-3 w-32 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </div>

            {/* Main content skeleton */}
            <div className="flex-1 space-y-8">
              {/* Stats cards skeleton */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-lg shadow-lg p-6">
                    <div className="h-12 w-12 bg-gray-200 rounded-lg mb-4 animate-pulse"></div>
                    <div className="h-8 w-16 bg-gray-200 rounded mb-2 animate-pulse"></div>
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>

              {/* Recent bookings skeleton */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="h-6 w-48 bg-gray-200 rounded mb-6 animate-pulse"></div>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
                      </div>
        </div>
      </div>
      
      {/* Advanced Performance Monitor */}
      <AdvancedPerformanceDashboard />
    </div>
  );
}

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <ParallaxSection backgroundImage="/images/hero-car.jpg" className="py-20" speed={0.3} overlayOpacity={0.8}>
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Brain className="h-5 w-5 text-white" />
              <span className="text-white font-medium">AI-Powered Dashboard</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Welcome back, {user?.firstName}!
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Your personalized car rental dashboard with intelligent insights
            </p>
          </ScrollReveal>
        </div>
      </ParallaxSection>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex gap-8">
          <UserSidebar />

          <div className="flex-1 space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {dashboardStats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <ScrollReveal key={stat.label} delay={index * 100}>
                    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      <CardContent className="p-6">
                        <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center mb-4`}>
                          <Icon className={`h-6 w-6 ${stat.color}`} />
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                        <p className="text-gray-600 font-medium">{stat.label}</p>
                        <div className="mt-2 flex items-center space-x-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                          <span className="text-xs text-green-600 font-medium">Live Data</span>
                        </div>
                      </CardContent>
                    </Card>
                  </ScrollReveal>
                )
              })}
            </div>

            {/* Recent Bookings */}
            <ScrollReveal>
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-green-600" />
                      <span>My Recent Bookings</span>
                    </CardTitle>
                    <Link href="/orders">
                      <Button variant="outline" size="sm">
                        View All
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {bookings.length === 0 ? (
                    <div className="text-center py-12">
                      <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                      <p className="text-gray-600 mb-6">Start exploring our amazing fleet!</p>
                      <Link href="/cars">
                        <Button className="bg-green-600 hover:bg-green-700">
                          Browse Cars
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Booking ID</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Car</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Pickup</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Dates</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.slice(0, 5).map((booking) => {
                            const startDate = new Date(booking.startDate);
                            const endDate = new Date(booking.endDate);
                            
                            return (
                              <tr key={booking.id} className="border-b hover:bg-gray-50">
                                <td className="py-3 px-4 text-blue-600 font-medium font-mono text-sm">
                                  #{booking.id.slice(-8)}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center space-x-3">
                                    {booking.car?.image && (
                                      <Image
                                        src={booking.car.image}
                                        alt={`${booking.car.brand} ${booking.car.model}`}
                                        width={40}
                                        height={30}
                                        className="rounded object-cover"
                                      />
                                    )}
                                    <div>
                                      <div className="font-medium">
                                        {booking.car ? `${booking.car.brand} ${booking.car.model}` : 'Unknown Car'}
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {booking.car?.type}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center space-x-2">
                                    <MapPin className="h-4 w-4 text-gray-400" />
                                    <span className="text-sm">{booking.pickupLocation}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="text-sm">
                                    <div>{startDate.toLocaleDateString()}</div>
                                    <div className="text-gray-500">to {endDate.toLocaleDateString()}</div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 font-semibold text-green-600">
                                  ${booking.totalAmount}
                                </td>
                                <td className="py-3 px-4">
                                  <Badge
                                    className={`${getStatusColor(booking.status)} text-white`}
                                  >
                                    {booking.status.toLowerCase()}
                                  </Badge>
                                </td>
                                <td className="py-3 px-4">
                                  <Button variant="ghost" size="sm">
                                    View
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </ScrollReveal>

            {/* AI Recommendations */}
            <ScrollReveal>
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-green-600" />
                    <span>AI Recommendations for You</span>
                  </CardTitle>
                  <p className="text-gray-600">Personalized suggestions based on your preferences</p>
                </CardHeader>
                <CardContent>
                  {recommendedCars.length === 0 ? (
                    <div className="text-center py-8">
                      <Zap className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">AI recommendations loading...</p>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {recommendedCars.map((car, index) => (
                        <Card key={car.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                          <div className="relative">
                            <Image
                              src={car.image || '/placeholder.svg'}
                              alt={`${car.brand} ${car.model}`}
                              width={300}
                              height={200}
                              className="w-full h-40 object-cover"
                            />
                            <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                              AI Pick
                            </div>
                            <div className="absolute top-2 left-2">
                              <Badge variant="secondary" className="text-xs">
                                {car.rating.toFixed(1)} ⭐
                              </Badge>
                            </div>
                          </div>
                          <CardContent className="p-4">
                            <h3 className="font-bold text-gray-900 mb-1">
                              {car.brand} {car.model}
                            </h3>
                            <p className="text-sm text-gray-600 mb-3">{car.year}</p>
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-bold text-green-600">
                                ${car.price}/day
                              </span>
                              <Link href={`/booking?carId=${car.id}`}>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  Book
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                  <div className="mt-6 text-center">
                    <Link href="/cars">
                      <Button variant="outline" className="w-full">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Explore More Cars
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </div>
      
      {/* Performance Monitor */}
      <DashboardPerformanceMonitor />
    </div>
  );
}

export default withAuth(DashboardPage);
