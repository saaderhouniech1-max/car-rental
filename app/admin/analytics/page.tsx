'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  BarChart3, PieChart, LineChart, TrendingUp, TrendingDown, 
  DollarSign, Users, Car, Calendar, Activity, Target,
  Filter, Search, Eye, Download, RefreshCw, Zap,
  AlertTriangle, CheckCircle, Clock, Star, MapPin,
  ArrowUpRight, ArrowDownRight, Minus, BarChart,
  PieChart as PieChartIcon, LineChart as LineChartIcon
} from 'lucide-react';
import { apiClient } from '@/lib/api';

interface AnalyticsData {
  revenue: {
    total: number;
    growth: number;
    monthly: { month: string; amount: number }[];
    byCategory: { category: string; amount: number }[];
  };
  bookings: {
    total: number;
    growth: number;
    daily: { date: string; count: number }[];
    byStatus: { status: string; count: number }[];
  };
  users: {
    total: number;
    growth: number;
    monthly: { month: string; count: number }[];
    byType: { type: string; count: number }[];
  };
  cars: {
    total: number;
    utilization: number;
    byBrand: { brand: string; count: number }[];
    byType: { type: string; count: number }[];
  };
}

interface MetricCard {
  title: string;
  value: string;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: any;
  color: string;
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [showExportDialog, setShowExportDialog] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      
      // Mock analytics data
      const mockData: AnalyticsData = {
        revenue: {
          total: 125847.50,
          growth: 15.2,
          monthly: [
            { month: 'Jan', amount: 85000 },
            { month: 'Feb', amount: 92000 },
            { month: 'Mar', amount: 98000 },
            { month: 'Apr', amount: 105000 },
            { month: 'May', amount: 112000 },
            { month: 'Jun', amount: 118000 },
            { month: 'Jul', amount: 122000 },
            { month: 'Aug', amount: 125847 }
          ],
          byCategory: [
            { category: 'Luxury Cars', amount: 45000 },
            { category: 'Economy Cars', amount: 35000 },
            { category: 'SUV', amount: 25000 },
            { category: 'Sports Cars', amount: 20847 }
          ]
        },
        bookings: {
          total: 3421,
          growth: 8.7,
          daily: [
            { date: '2025-08-20', count: 45 },
            { date: '2025-08-21', count: 52 },
            { date: '2025-08-22', count: 48 },
            { date: '2025-08-23', count: 61 },
            { date: '2025-08-24', count: 58 },
            { date: '2025-08-25', count: 67 },
            { date: '2025-08-26', count: 72 }
          ],
          byStatus: [
            { status: 'Completed', count: 2850 },
            { status: 'Active', count: 421 },
            { status: 'Cancelled', count: 150 }
          ]
        },
        users: {
          total: 1247,
          growth: 12.3,
          monthly: [
            { month: 'Jan', count: 800 },
            { month: 'Feb', count: 850 },
            { month: 'Mar', count: 920 },
            { month: 'Apr', count: 980 },
            { month: 'May', count: 1050 },
            { month: 'Jun', count: 1120 },
            { month: 'Jul', count: 1180 },
            { month: 'Aug', count: 1247 }
          ],
          byType: [
            { type: 'Regular Users', count: 1050 },
            { type: 'Premium Users', count: 150 },
            { type: 'Business Users', count: 47 }
          ]
        },
        cars: {
          total: 89,
          utilization: 78.5,
          byBrand: [
            { brand: 'Toyota', count: 25 },
            { brand: 'Honda', count: 18 },
            { brand: 'BMW', count: 15 },
            { brand: 'Mercedes', count: 12 },
            { brand: 'Audi', count: 10 },
            { brand: 'Others', count: 9 }
          ],
          byType: [
            { type: 'Sedan', count: 35 },
            { type: 'SUV', count: 25 },
            { type: 'Luxury', count: 20 },
            { type: 'Sports', count: 9 }
          ]
        }
      };

      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMetricCards = (): MetricCard[] => {
    if (!analyticsData) return [];
    
    return [
      {
        title: 'Total Revenue',
        value: `$${analyticsData.revenue.total.toLocaleString()}`,
        change: analyticsData.revenue.growth,
        changeType: analyticsData.revenue.growth > 0 ? 'increase' : 'decrease',
        icon: DollarSign,
        color: 'text-green-600'
      },
      {
        title: 'Total Bookings',
        value: analyticsData.bookings.total.toLocaleString(),
        change: analyticsData.bookings.growth,
        changeType: analyticsData.bookings.growth > 0 ? 'increase' : 'decrease',
        icon: Calendar,
        color: 'text-blue-600'
      },
      {
        title: 'Total Users',
        value: analyticsData.users.total.toLocaleString(),
        change: analyticsData.users.growth,
        changeType: analyticsData.users.growth > 0 ? 'increase' : 'decrease',
        icon: Users,
        color: 'text-purple-600'
      },
      {
        title: 'Fleet Utilization',
        value: `${analyticsData.cars.utilization}%`,
        change: 2.1,
        changeType: 'increase',
        icon: Car,
        color: 'text-orange-600'
      }
    ];
  };

  const getChangeIcon = (changeType: string) => {
    switch (changeType) {
      case 'increase': return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      case 'decrease': return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      default: return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getChangeColor = (changeType: string) => {
    switch (changeType) {
      case 'increase': return 'text-green-600';
      case 'decrease': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Failed to load analytics data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-1">Comprehensive business insights and performance metrics</p>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="90d">Last 90 Days</SelectItem>
                <SelectItem value="1y">Last Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadAnalytics}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setShowExportDialog(true)}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {getMetricCards().map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className={`h-4 w-4 ${metric.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <div className="flex items-center space-x-1 mt-1">
                    {getChangeIcon(metric.changeType)}
                    <span className={`text-xs ${getChangeColor(metric.changeType)}`}>
                      {metric.change > 0 ? '+' : ''}{metric.change}%
                    </span>
                    <span className="text-xs text-gray-500">from last period</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Main Analytics */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Revenue Trend</span>
                  </CardTitle>
                  <CardDescription>Monthly revenue performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <LineChart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Revenue trend chart will be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Booking Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5" />
                    <span>Booking Status</span>
                  </CardTitle>
                  <CardDescription>Distribution of booking statuses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <PieChart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Booking distribution chart will be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* User Growth */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>User Growth</span>
                  </CardTitle>
                  <CardDescription>Monthly user registration trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">User growth chart will be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Fleet Utilization */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Car className="h-5 w-5" />
                    <span>Fleet Utilization</span>
                  </CardTitle>
                  <CardDescription>Car fleet performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <Activity className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Fleet utilization chart will be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue by Category */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Category</CardTitle>
                  <CardDescription>Revenue breakdown by car category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.revenue.byCategory.map((category, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category.category}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${(category.amount / analyticsData.revenue.total) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">${category.amount.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Monthly Revenue */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Revenue</CardTitle>
                  <CardDescription>Revenue trends over the last 8 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.revenue.monthly.map((month, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{month.month}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(month.amount / Math.max(...analyticsData.revenue.monthly.map(m => m.amount))) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">${month.amount.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Daily Bookings */}
              <Card>
                <CardHeader>
                  <CardTitle>Daily Bookings</CardTitle>
                  <CardDescription>Booking count for the last 7 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.bookings.daily.map((day, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{new Date(day.date).toLocaleDateString()}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-purple-600 h-2 rounded-full" 
                              style={{ width: `${(day.count / Math.max(...analyticsData.bookings.daily.map(d => d.count))) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{day.count} bookings</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Booking Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Booking Status Distribution</CardTitle>
                  <CardDescription>Current booking status breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.bookings.byStatus.map((status, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{status.status}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-orange-600 h-2 rounded-full" 
                              style={{ width: `${(status.count / analyticsData.bookings.total) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{status.count} ({((status.count / analyticsData.bookings.total) * 100).toFixed(1)}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* User Types */}
              <Card>
                <CardHeader>
                  <CardTitle>User Types</CardTitle>
                  <CardDescription>Distribution of user types</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.users.byType.map((type, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{type.type}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-indigo-600 h-2 rounded-full" 
                              style={{ width: `${(type.count / analyticsData.users.total) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{type.count} ({((type.count / analyticsData.users.total) * 100).toFixed(1)}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Monthly User Growth */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly User Growth</CardTitle>
                  <CardDescription>User registration trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.users.monthly.map((month, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{month.month}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-pink-600 h-2 rounded-full" 
                              style={{ width: `${(month.count / Math.max(...analyticsData.users.monthly.map(m => m.count))) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{month.count} users</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Export Dialog */}
        <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Export Analytics</DialogTitle>
              <DialogDescription>
                Export analytics data in your preferred format
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>PDF Report</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Excel Data</span>
                </Button>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowExportDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowExportDialog(false)}>
                  Export
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
