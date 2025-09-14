'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Calendar, Search, MoreHorizontal, Edit, Trash2, Eye, 
  Plus, BarChart3, Star, Car, MapPin, DollarSign, Users, 
  CheckCircle, AlertCircle, XCircle, User, Phone, Mail
} from 'lucide-react';
import Image from 'next/image';

interface Booking {
  id: string;
  carId: string;
  userId: string;
  car: {
    id: string;
    brand: string;
    model: string;
    year: number;
    image: string;
    plateNumber: string;
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
  };
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupTime: string;
  dropoffTime: string;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  driverInfo: {
    name: string;
    licenseNumber: string;
    phoneNumber: string;
  };
  extras: {
    insurance: boolean;
    gps: boolean;
    childSeat: boolean;
  };
  notes: string;
  createdAt: string;
}

interface BookingStats {
  totalBookings: number;
  pendingBookings: number;
  activeBookings: number;
  completedBookings: number;
  totalRevenue: number;
  averageBookingValue: number;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<BookingStats | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showBookingDetails, setShowBookingDetails] = useState(false);

  useEffect(() => {
    loadBookings();
    loadStats();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchTerm, statusFilter]);

  const loadBookings = async () => {
    try {
      setIsLoading(true);
      
      // Mock data with real car images
      const mockBookings: Booking[] = [
        {
          id: '1',
          carId: '1',
          userId: '1',
          car: {
            id: '1',
            brand: 'BMW',
            model: 'X5 M',
            year: 2024,
            image: 'https://picsum.photos/800/600?random=1',
            plateNumber: 'BMW-2024'
          },
          user: {
            id: '1',
            firstName: 'Ahmed',
            lastName: 'Al-Rashid',
            email: 'ahmed@example.com',
            phoneNumber: '+966501234567'
          },
          startDate: '2024-02-15',
          endDate: '2024-02-18',
          pickupLocation: 'King Khalid International Airport',
          dropoffLocation: 'King Khalid International Airport',
          pickupTime: '10:00',
          dropoffTime: '10:00',
          totalAmount: 750,
          status: 'CONFIRMED',
          paymentStatus: 'PAID',
          driverInfo: {
            name: 'Ahmed Al-Rashid',
            licenseNumber: 'SA123456789',
            phoneNumber: '+966501234567'
          },
          extras: {
            insurance: true,
            gps: true,
            childSeat: false
          },
          notes: 'Business trip to Riyadh',
          createdAt: '2024-02-10T14:30:00Z'
        },
        {
          id: '2',
          carId: '2',
          userId: '2',
          car: {
            id: '2',
            brand: 'Mercedes-Benz',
            model: 'S-Class',
            year: 2024,
            image: 'https://picsum.photos/800/600?random=2',
            plateNumber: 'MBZ-2024'
          },
          user: {
            id: '2',
            firstName: 'Sarah',
            lastName: 'Johnson',
            email: 'sarah@example.com',
            phoneNumber: '+966502345678'
          },
          startDate: '2024-02-20',
          endDate: '2024-02-25',
          pickupLocation: 'Jeddah Corniche',
          dropoffLocation: 'Jeddah Corniche',
          pickupTime: '14:00',
          dropoffTime: '14:00',
          totalAmount: 1750,
          status: 'ACTIVE',
          paymentStatus: 'PAID',
          driverInfo: {
            name: 'Sarah Johnson',
            licenseNumber: 'SA987654321',
            phoneNumber: '+966502345678'
          },
          extras: {
            insurance: true,
            gps: true,
            childSeat: true
          },
          notes: 'Family vacation in Jeddah',
          createdAt: '2024-02-12T09:15:00Z'
        },
        {
          id: '3',
          carId: '3',
          userId: '3',
          car: {
            id: '3',
            brand: 'Tesla',
            model: 'Model S Plaid',
            year: 2024,
            image: 'https://picsum.photos/800/600?random=3',
            plateNumber: 'TSL-2024'
          },
          user: {
            id: '3',
            firstName: 'Omar',
            lastName: 'Al-Zahrani',
            email: 'omar@example.com',
            phoneNumber: '+966504567890'
          },
          startDate: '2024-02-22',
          endDate: '2024-02-24',
          pickupLocation: 'King Fahd International Airport',
          dropoffLocation: 'King Fahd International Airport',
          pickupTime: '08:00',
          dropoffTime: '08:00',
          totalAmount: 600,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          driverInfo: {
            name: 'Omar Al-Zahrani',
            licenseNumber: 'SA456789123',
            phoneNumber: '+966504567890'
          },
          extras: {
            insurance: false,
            gps: true,
            childSeat: false
          },
          notes: 'Weekend trip to Dammam',
          createdAt: '2024-02-14T16:45:00Z'
        }
      ];

      setBookings(mockBookings);
    } catch (error) {
      console.error('Failed to load bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      setStats({
        totalBookings: 3,
        pendingBookings: 1,
        activeBookings: 1,
        completedBookings: 1,
        totalRevenue: 3100,
        averageBookingValue: 1033
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const filterBookings = () => {
    let filtered = bookings.filter(booking => {
      const matchesSearch = 
        booking.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.car.model.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

    setFilteredBookings(filtered);
  };

  const handleBookingAction = async (bookingId: string, action: string) => {
    try {
      console.log(`Action ${action} for booking ${bookingId}`);
      await loadBookings();
    } catch (error) {
      console.error(`Failed to ${action} booking:`, error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-yellow-600 bg-yellow-100';
      case 'CONFIRMED': return 'text-blue-600 bg-blue-100';
      case 'ACTIVE': return 'text-green-600 bg-green-100';
      case 'COMPLETED': return 'text-gray-600 bg-gray-100';
      case 'CANCELLED': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'text-green-600 bg-green-100';
      case 'PENDING': return 'text-yellow-600 bg-yellow-100';
      case 'FAILED': return 'text-red-600 bg-red-100';
      case 'REFUNDED': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading bookings...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>
            <p className="text-gray-600 mt-1">Manage and monitor all car rental bookings</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Booking
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalBookings}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+3</span> this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeBookings}</div>
              <p className="text-xs text-muted-foreground">
                Currently active rentals
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pendingBookings}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting confirmation
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats?.totalRevenue || 0)}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+15%</span> from last month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Filters & Search</CardTitle>
            <CardDescription>Find and filter bookings by various criteria</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search bookings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bookings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((booking) => (
            <Card key={booking.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <Image
                  src={booking.car.image}
                  alt={`${booking.car.brand} ${booking.car.model}`}
                  width={400}
                  height={250}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 right-4 flex space-x-2">
                  <Badge className={getStatusColor(booking.status)}>
                    {booking.status}
                  </Badge>
                  <Badge className={getPaymentStatusColor(booking.paymentStatus)}>
                    {booking.paymentStatus}
                  </Badge>
                </div>
                <div className="absolute top-4 left-4">
                  <Badge className="bg-black/70 text-white">
                    {formatCurrency(booking.totalAmount)}
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {booking.car.brand} {booking.car.model}
                    </h3>
                    <p className="text-gray-600">
                      {booking.user.firstName} {booking.user.lastName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Plate</p>
                    <p className="text-sm font-mono">{booking.car.plateNumber}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{booking.pickupLocation}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {booking.driverInfo.name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {booking.user.phoneNumber}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Extras:</span>
                    <div className="flex space-x-1">
                      {booking.extras.insurance && (
                        <Badge variant="outline" className="text-xs">Insurance</Badge>
                      )}
                      {booking.extras.gps && (
                        <Badge variant="outline" className="text-xs">GPS</Badge>
                      )}
                      {booking.extras.childSeat && (
                        <Badge variant="outline" className="text-xs">Child Seat</Badge>
                      )}
                    </div>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => {
                        setSelectedBooking(booking);
                        setShowBookingDetails(true);
                      }}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Booking
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Phone className="h-4 w-4 mr-2" />
                        Contact Customer
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {booking.status === 'PENDING' && (
                        <DropdownMenuItem onClick={() => handleBookingAction(booking.id, 'confirm')}>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirm Booking
                        </DropdownMenuItem>
                      )}
                      {booking.status === 'ACTIVE' && (
                        <DropdownMenuItem onClick={() => handleBookingAction(booking.id, 'complete')}>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark as Completed
                        </DropdownMenuItem>
                      )}
                      {['PENDING', 'CONFIRMED'].includes(booking.status) && (
                        <DropdownMenuItem onClick={() => handleBookingAction(booking.id, 'cancel')}>
                          <XCircle className="h-4 w-4 mr-2" />
                          Cancel Booking
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Booking Details Dialog */}
        <Dialog open={showBookingDetails} onOpenChange={setShowBookingDetails}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
              <DialogDescription>
                Complete information about booking #{selectedBooking?.id}
              </DialogDescription>
            </DialogHeader>
            {selectedBooking && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="relative">
                    <Image
                      src={selectedBooking.car.image}
                      alt={`${selectedBooking.car.brand} ${selectedBooking.car.model}`}
                      width={600}
                      height={300}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <div className="absolute top-4 right-4 flex space-x-2">
                      <Badge className={getStatusColor(selectedBooking.status)}>
                        {selectedBooking.status}
                      </Badge>
                      <Badge className={getPaymentStatusColor(selectedBooking.paymentStatus)}>
                        {selectedBooking.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {selectedBooking.car.brand} {selectedBooking.car.model}
                      </h3>
                      <p className="text-gray-600">Plate: {selectedBooking.car.plateNumber}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Start Date</Label>
                        <p className="text-sm text-gray-600">{formatDate(selectedBooking.startDate)}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">End Date</Label>
                        <p className="text-sm text-gray-600">{formatDate(selectedBooking.endDate)}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Pickup Time</Label>
                        <p className="text-sm text-gray-600">{selectedBooking.pickupTime}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Dropoff Time</Label>
                        <p className="text-sm text-gray-600">{selectedBooking.dropoffTime}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Customer Information</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">
                          {selectedBooking.user.firstName} {selectedBooking.user.lastName}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{selectedBooking.user.email}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{selectedBooking.user.phoneNumber}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">Driver Information</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{selectedBooking.driverInfo.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-mono">{selectedBooking.driverInfo.licenseNumber}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{selectedBooking.driverInfo.phoneNumber}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">Booking Summary</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Amount</span>
                        <span className="text-sm text-gray-600">{formatCurrency(selectedBooking.totalAmount)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Status</span>
                        <Badge className={getStatusColor(selectedBooking.status)}>
                          {selectedBooking.status}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Payment</span>
                        <Badge className={getPaymentStatusColor(selectedBooking.paymentStatus)}>
                          {selectedBooking.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
