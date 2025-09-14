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
  Download, Calendar, DollarSign, Users, Car, Activity,
  FileText, Filter, Search, Eye, RefreshCw, Zap,
  AlertTriangle, CheckCircle, Clock, Star, MapPin
} from 'lucide-react';
import { apiClient } from '@/lib/api';

interface ReportData {
  id: string;
  name: string;
  type: 'revenue' | 'bookings' | 'users' | 'cars' | 'performance';
  period: string;
  data: any;
  generatedAt: string;
  status: 'completed' | 'processing' | 'failed';
}

interface ReportFilters {
  dateRange: string;
  reportType: string;
  groupBy: string;
  includeCharts: boolean;
  format: 'pdf' | 'excel' | 'csv';
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<ReportFilters>({
    dateRange: '30d',
    reportType: 'all',
    groupBy: 'day',
    includeCharts: true,
    format: 'pdf'
  });
  const [showGenerateReport, setShowGenerateReport] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      
      // Mock reports data
      const mockReports: ReportData[] = [
        {
          id: 'report-1',
          name: 'Monthly Revenue Report',
          type: 'revenue',
          period: 'August 2025',
          data: {
            totalRevenue: 125847.50,
            totalBookings: 3421,
            averageBookingValue: 367.50,
            growthRate: 12.5
          },
          generatedAt: '2025-08-25T20:00:00Z',
          status: 'completed'
        },
        {
          id: 'report-2',
          name: 'User Activity Report',
          type: 'users',
          period: 'Last 30 Days',
          data: {
            totalUsers: 1247,
            activeUsers: 1189,
            newUsers: 156,
            userGrowth: 8.2
          },
          generatedAt: '2025-08-24T15:30:00Z',
          status: 'completed'
        },
        {
          id: 'report-3',
          name: 'Fleet Performance Report',
          type: 'cars',
          period: 'Q3 2025',
          data: {
            totalCars: 89,
            utilizationRate: 78.5,
            averageRating: 4.7,
            maintenanceAlerts: 3
          },
          generatedAt: '2025-08-23T10:15:00Z',
          status: 'completed'
        },
        {
          id: 'report-4',
          name: 'Booking Analytics Report',
          type: 'bookings',
          period: 'Last 7 Days',
          data: {
            totalBookings: 234,
            completedBookings: 218,
            cancelledBookings: 16,
            completionRate: 93.2
          },
          generatedAt: '2025-08-22T14:45:00Z',
          status: 'processing'
        }
      ];

      setReports(mockReports);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateReport = async () => {
    try {
      setGeneratingReport(true);
      
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Add new report to list
      const newReport: ReportData = {
        id: `report-${Date.now()}`,
        name: `${filters.reportType.charAt(0).toUpperCase() + filters.reportType.slice(1)} Report`,
        type: filters.reportType as any,
        period: filters.dateRange,
        data: {},
        generatedAt: new Date().toISOString(),
        status: 'completed'
      };
      
      setReports(prev => [newReport, ...prev]);
      setShowGenerateReport(false);
      setGeneratingReport(false);
      
      alert('Report generated successfully!');
    } catch (error) {
      console.error('Failed to generate report:', error);
      setGeneratingReport(false);
      alert('Failed to generate report. Please try again.');
    }
  };

  const downloadReport = async (reportId: string, format: string) => {
    try {
      // Simulate download
      console.log(`Downloading report ${reportId} in ${format} format`);
      
      // In a real app, this would trigger a file download
      alert(`Downloading report in ${format.toUpperCase()} format...`);
    } catch (error) {
      console.error('Failed to download report:', error);
      alert('Failed to download report. Please try again.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'revenue': return DollarSign;
      case 'bookings': return Calendar;
      case 'users': return Users;
      case 'cars': return Car;
      case 'performance': return Activity;
      default: return FileText;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading reports...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-1">Generate and view comprehensive business reports</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={loadReports}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setShowGenerateReport(true)}>
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reports.length}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+2</span> this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reports.filter(r => r.status === 'completed').length}
              </div>
              <p className="text-xs text-muted-foreground">
                {((reports.filter(r => r.status === 'completed').length / reports.length) * 100).toFixed(1)}% success rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Processing</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reports.filter(r => r.status === 'processing').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Currently generating
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Downloads</CardTitle>
              <Download className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+12%</span> from last month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="reports" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="reports" className="space-y-6">
            {/* Reports List */}
            <Card>
              <CardHeader>
                <CardTitle>Generated Reports</CardTitle>
                <CardDescription>View and download your generated reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.map((report) => {
                    const Icon = getTypeIcon(report.type);
                    return (
                      <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Icon className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{report.name}</h4>
                            <p className="text-sm text-gray-600">
                              {report.period} • Generated {formatDate(report.generatedAt)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Badge className={getStatusColor(report.status)}>
                            {report.status}
                          </Badge>
                          
                          {report.status === 'completed' && (
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => downloadReport(report.id, 'pdf')}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                PDF
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => downloadReport(report.id, 'excel')}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Excel
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => downloadReport(report.id, 'csv')}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                CSV
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Revenue Trends</span>
                  </CardTitle>
                  <CardDescription>Monthly revenue performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <LineChart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Revenue chart will be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Booking Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5" />
                    <span>Booking Distribution</span>
                  </CardTitle>
                  <CardDescription>Booking status distribution</CardDescription>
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
                  <CardDescription>User registration trends</CardDescription>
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

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AI Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="h-5 w-5" />
                    <span>AI Recommendations</span>
                  </CardTitle>
                  <CardDescription>Intelligent insights for business optimization</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                      <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-900">
                        Revenue increased by 15% in August. Consider expanding fleet during peak season.
                      </p>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                      <Users className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-green-900">
                        User retention rate improved by 8%. Focus on customer satisfaction initiatives.
                      </p>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-yellow-900">
                        Cancellation rate increased by 5%. Review booking policies and pricing strategy.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Performance Metrics</span>
                  </CardTitle>
                  <CardDescription>Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Revenue Growth</span>
                      <span className="text-sm text-green-600">+15.2%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">User Growth</span>
                      <span className="text-sm text-green-600">+8.7%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Booking Completion Rate</span>
                      <span className="text-sm text-green-600">93.2%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Customer Satisfaction</span>
                      <span className="text-sm text-green-600">4.7/5.0</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Fleet Utilization</span>
                      <span className="text-sm text-blue-600">78.5%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Average Response Time</span>
                      <span className="text-sm text-yellow-600">2.3 hours</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Generate Report Dialog */}
        <Dialog open={showGenerateReport} onOpenChange={setShowGenerateReport}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Generate New Report</DialogTitle>
              <DialogDescription>
                Configure and generate a new business report
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reportType">Report Type</Label>
                  <Select 
                    value={filters.reportType} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, reportType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Reports</SelectItem>
                      <SelectItem value="revenue">Revenue Report</SelectItem>
                      <SelectItem value="bookings">Bookings Report</SelectItem>
                      <SelectItem value="users">Users Report</SelectItem>
                      <SelectItem value="cars">Cars Report</SelectItem>
                      <SelectItem value="performance">Performance Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dateRange">Date Range</Label>
                  <Select 
                    value={filters.dateRange} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 Days</SelectItem>
                      <SelectItem value="30d">Last 30 Days</SelectItem>
                      <SelectItem value="90d">Last 90 Days</SelectItem>
                      <SelectItem value="1y">Last Year</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="groupBy">Group By</Label>
                  <Select 
                    value={filters.groupBy} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, groupBy: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">Day</SelectItem>
                      <SelectItem value="week">Week</SelectItem>
                      <SelectItem value="month">Month</SelectItem>
                      <SelectItem value="quarter">Quarter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="format">Export Format</Label>
                  <Select 
                    value={filters.format} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, format: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includeCharts"
                  checked={filters.includeCharts}
                  onChange={(e) => setFilters(prev => ({ ...prev, includeCharts: e.target.checked }))}
                />
                <Label htmlFor="includeCharts">Include charts and graphs</Label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowGenerateReport(false)}>
                  Cancel
                </Button>
                <Button onClick={generateReport} disabled={generatingReport}>
                  {generatingReport ? 'Generating...' : 'Generate Report'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
