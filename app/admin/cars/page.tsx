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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  Car, Search, Filter, MoreHorizontal, Edit, Trash2, Eye, 
  Plus, Settings, BarChart3, PieChart, Brain, Zap, Star,
  Calendar, MapPin, DollarSign, Fuel, Users, Clock,
  CheckCircle, AlertCircle, XCircle, Wrench, Camera
} from 'lucide-react';
import Image from 'next/image';
import { apiClient } from '@/lib/api';

interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  fuelType: string;
  transmission: string;
  seats: number;
  dailyRate: number;
  image: string;
  isAvailable: boolean;
  averageRating: number;
  totalReviews: number;
  mileage: number;
  color: string;
  plateNumber: string;
  vin: string;
  features: string[];
  createdAt: string;
  updatedAt: string;
}

interface CarStats {
  totalCars: number;
  availableCars: number;
  rentedCars: number;
  maintenanceCars: number;
  totalRevenue: number;
  averageRating: number;
  popularBrands: { brand: string; count: number }[];
  carTypes: { type: string; count: number }[];
}

export default function AdminCarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [stats, setStats] = useState<CarStats | null>(null);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddCar, setShowAddCar] = useState(false);
  const [showCarDetails, setShowCarDetails] = useState(false);

  useEffect(() => {
    loadCars();
    loadStats();
  }, []);

  useEffect(() => {
    filterCars();
  }, [cars, searchTerm, typeFilter, brandFilter, statusFilter]);

  const loadCars = async () => {
    try {
      setIsLoading(true);
      
      // Mock data with real car images
      const mockCars: Car[] = [
        {
          id: '1',
          brand: 'BMW',
          model: 'X5 M',
          year: 2024,
          type: 'SUV',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 7,
          dailyRate: 250,
          image: 'https://picsum.photos/800/600?random=1',
          isAvailable: true,
          averageRating: 4.8,
          totalReviews: 45,
          mileage: 15000,
          color: 'Alpine White',
          plateNumber: 'BMW-2024',
          vin: 'WBA5A7C50FD123456',
          features: ['M Sport Package', 'Panoramic Roof', 'Premium Audio', 'Navigation'],
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-15T10:30:00Z',
        },
        {
          id: '2',
          brand: 'Mercedes-Benz',
          model: 'S-Class',
          year: 2024,
          type: 'Luxury',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 5,
          dailyRate: 350,
          image: 'https://picsum.photos/800/600?random=2',
          isAvailable: true,
          averageRating: 4.9,
          totalReviews: 32,
          mileage: 8000,
          color: 'Obsidian Black',
          plateNumber: 'MBZ-2024',
          vin: 'WDD1J6BB0FA123456',
          features: ['Burmester Audio', 'Massage Seats', 'Night Vision', 'Magic Body Control'],
          createdAt: '2024-01-10T14:20:00Z',
          updatedAt: '2024-01-10T14:20:00Z',
        },
        {
          id: '3',
          brand: 'Tesla',
          model: 'Model S Plaid',
          year: 2024,
          type: 'Electric',
          fuelType: 'Electric',
          transmission: 'Automatic',
          seats: 5,
          dailyRate: 300,
          image: 'https://picsum.photos/800/600?random=3',
          isAvailable: true,
          averageRating: 4.7,
          totalReviews: 28,
          mileage: 12000,
          color: 'Deep Blue Metallic',
          plateNumber: 'TSL-2024',
          vin: '5YJS3E1B0PF123456',
          features: ['Autopilot', 'Ludicrous Mode', 'Premium Interior', 'Supercharging'],
          createdAt: '2024-01-05T09:15:00Z',
          updatedAt: '2024-01-05T09:15:00Z',
        },
        {
          id: '4',
          brand: 'Porsche',
          model: '911 Carrera S',
          year: 2024,
          type: 'Sports',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 4,
          dailyRate: 400,
          image: 'https://picsum.photos/800/600?random=4',
          isAvailable: false,
          averageRating: 4.9,
          totalReviews: 56,
          mileage: 5000,
          color: 'GT Silver Metallic',
          plateNumber: 'PCH-2024',
          vin: 'WP0AB2A91LS123456',
          features: ['Sport Chrono Package', 'PASM', 'Porsche Torque Vectoring', 'Sport Exhaust'],
          createdAt: '2024-01-20T16:45:00Z',
          updatedAt: '2024-01-20T16:45:00Z',
        },
        {
          id: '5',
          brand: 'Audi',
          model: 'RS e-tron GT',
          year: 2024,
          type: 'Electric',
          fuelType: 'Electric',
          transmission: 'Automatic',
          seats: 5,
          dailyRate: 280,
          image: 'https://picsum.photos/800/600?random=5',
          isAvailable: true,
          averageRating: 4.6,
          totalReviews: 19,
          mileage: 9000,
          color: 'Daytona Gray',
          plateNumber: 'AUD-2024',
          vin: 'WAUZZZ8V0KA123456',
          features: ['Bang & Olufsen Audio', 'Matrix LED Headlights', 'Virtual Cockpit', 'Quattro'],
          createdAt: '2024-01-12T11:30:00Z',
          updatedAt: '2024-01-12T11:30:00Z',
        },
        {
          id: '6',
          brand: 'Range Rover',
          model: 'Sport',
          year: 2024,
          type: 'SUV',
          fuelType: 'Hybrid',
          transmission: 'Automatic',
          seats: 7,
          dailyRate: 320,
          image: 'https://picsum.photos/800/600?random=6',
          isAvailable: true,
          averageRating: 4.5,
          totalReviews: 41,
          mileage: 18000,
          color: 'Santorini Black',
          plateNumber: 'RNG-2024',
          vin: 'SALGS2SE0KA123456',
          features: ['Terrain Response', 'Meridian Audio', 'Panoramic Roof', 'All-Terrain Progress Control'],
          createdAt: '2024-01-08T13:20:00Z',
          updatedAt: '2024-01-08T13:20:00Z',
        },
        {
          id: '7',
          brand: 'Ferrari',
          model: 'F8 Tributo',
          year: 2024,
          type: 'Supercar',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 2,
          dailyRate: 800,
          image: 'https://picsum.photos/800/600?random=7',
          isAvailable: false,
          averageRating: 5.0,
          totalReviews: 12,
          mileage: 2000,
          color: 'Rosso Corsa',
          plateNumber: 'FERR-2024',
          vin: 'ZFF79ALA0L0234567',
          features: ['Carbon Fiber Interior', 'Racing Seats', 'Launch Control', 'Ferrari Dynamic Enhancer'],
          createdAt: '2024-01-25T10:00:00Z',
          updatedAt: '2024-01-25T10:00:00Z',
        },
        {
          id: '8',
          brand: 'Lamborghini',
          model: 'Huracán EVO',
          year: 2024,
          type: 'Supercar',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          seats: 2,
          dailyRate: 750,
          image: 'https://picsum.photos/800/600?random=8',
          isAvailable: true,
          averageRating: 4.9,
          totalReviews: 8,
          mileage: 1500,
          color: 'Verde Mantis',
          plateNumber: 'LMB-2024',
          vin: 'ZHWUC1ZF0LLA12345',
          features: ['Carbon Ceramic Brakes', 'Lifting System', 'Lamborghini Telemetry', 'Sport Exhaust'],
          createdAt: '2024-01-30T15:30:00Z',
          updatedAt: '2024-01-30T15:30:00Z',
        }
      ];

      setCars(mockCars);
    } catch (error) {
      console.error('Failed to load cars:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      setStats({
        totalCars: 8,
        availableCars: 6,
        rentedCars: 2,
        maintenanceCars: 0,
        totalRevenue: 125000,
        averageRating: 4.8,
        popularBrands: [
          { brand: 'BMW', count: 2 },
          { brand: 'Mercedes', count: 1 },
          { brand: 'Tesla', count: 1 },
          { brand: 'Porsche', count: 1 }
        ],
        carTypes: [
          { type: 'SUV', count: 2 },
          { type: 'Luxury', count: 1 },
          { type: 'Electric', count: 2 },
          { type: 'Sports', count: 1 },
          { type: 'Supercar', count: 2 }
        ]
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const filterCars = () => {
    let filtered = cars.filter(car => {
      const matchesSearch = 
        car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.plateNumber.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = typeFilter === 'all' || car.type === typeFilter;
      const matchesBrand = brandFilter === 'all' || car.brand === brandFilter;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'available' && car.isAvailable) ||
        (statusFilter === 'rented' && !car.isAvailable);
      
      return matchesSearch && matchesType && matchesBrand && matchesStatus;
    });

    setFilteredCars(filtered);
  };

  const handleCarAction = async (carId: string, action: string) => {
    try {
      switch (action) {
        case 'edit':
          // Handle edit
          break;
        case 'delete':
          // Handle delete
          break;
        case 'toggle-availability':
          // Handle availability toggle
          break;
      }
      
      await loadCars();
    } catch (error) {
      console.error(`Failed to ${action} car:`, error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusColor = (isAvailable: boolean) => {
    return isAvailable ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'SUV': return 'text-blue-600 bg-blue-100';
      case 'Luxury': return 'text-purple-600 bg-purple-100';
      case 'Electric': return 'text-green-600 bg-green-100';
      case 'Sports': return 'text-orange-600 bg-orange-100';
      case 'Supercar': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading cars...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Car Fleet Management</h1>
            <p className="text-gray-600 mt-1">Manage your premium car fleet with AI-powered insights</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
            <Button onClick={() => setShowAddCar(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Car
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Cars</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalCars}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+2</span> this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.availableCars}</div>
              <p className="text-xs text-muted-foreground">
                {((stats?.availableCars || 0) / (stats?.totalCars || 1) * 100).toFixed(1)}% of fleet
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Currently Rented</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.rentedCars}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-blue-600">Active rentals</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.averageRating}/5.0</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+0.2</span> from last month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="cars" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cars">Cars</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="cars" className="space-y-6">
            {/* Filters and Search */}
            <Card>
              <CardHeader>
                <CardTitle>Filters & Search</CardTitle>
                <CardDescription>Find and filter cars by various criteria</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="search">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="search"
                        placeholder="Search cars..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="Sedan">Sedan</SelectItem>
                        <SelectItem value="SUV">SUV</SelectItem>
                        <SelectItem value="Hatchback">Hatchback</SelectItem>
                        <SelectItem value="Coupe">Coupe</SelectItem>
                        <SelectItem value="Convertible">Convertible</SelectItem>
                        <SelectItem value="Truck">Truck</SelectItem>
                        <SelectItem value="Electric">Electric</SelectItem>
                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                        <SelectItem value="Luxury">Luxury</SelectItem>
                        <SelectItem value="Sports">Sports</SelectItem>
                        <SelectItem value="Supercar">Supercar</SelectItem>
                        <SelectItem value="Compact">Compact</SelectItem>
                        <SelectItem value="Van">Van</SelectItem>
                        <SelectItem value="Pickup">Pickup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="brand">Brand</Label>
                    <Select value={brandFilter} onValueChange={setBrandFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All brands" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Brands</SelectItem>
                        <SelectItem value="BMW">BMW</SelectItem>
                        <SelectItem value="Mercedes-Benz">Mercedes-Benz</SelectItem>
                        <SelectItem value="Tesla">Tesla</SelectItem>
                        <SelectItem value="Porsche">Porsche</SelectItem>
                        <SelectItem value="Audi">Audi</SelectItem>
                        <SelectItem value="Range Rover">Range Rover</SelectItem>
                        <SelectItem value="Ferrari">Ferrari</SelectItem>
                        <SelectItem value="Lamborghini">Lamborghini</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="rented">Rented</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCars.map((car) => (
                <Card key={car.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <Image
                      src={car.image}
                      alt={`${car.brand} ${car.model}`}
                      width={400}
                      height={250}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-4 right-4 flex space-x-2">
                      <Badge className={getStatusColor(car.isAvailable)}>
                        {car.isAvailable ? 'Available' : 'Rented'}
                      </Badge>
                      <Badge className={getTypeColor(car.type)}>
                        {car.type}
                      </Badge>
                    </div>
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-black/70 text-white">
                        {formatCurrency(car.dailyRate)}/day
                      </Badge>
                    </div>
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{car.brand} {car.model}</h3>
                        <p className="text-gray-600">{car.year} • {car.color}</p>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{car.averageRating}</span>
                        <span className="text-sm text-gray-500">({car.totalReviews})</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <Fuel className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{car.fuelType}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{car.seats} seats</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{car.mileage.toLocaleString()} km</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{car.transmission}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Plate:</span>
                        <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                          {car.plateNumber}
                        </span>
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
                            setSelectedCar(car);
                            setShowCarDetails(true);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Car
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Camera className="h-4 w-4 mr-2" />
                            Update Photos
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleCarAction(car.id, 'toggle-availability')}>
                            {car.isAvailable ? (
                              <>
                                <XCircle className="h-4 w-4 mr-2" />
                                Mark as Rented
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark as Available
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Car
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Popular Brands</span>
                  </CardTitle>
                  <CardDescription>Most popular car brands in your fleet</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats?.popularBrands.map((brand) => (
                      <div key={brand.brand} className="flex items-center justify-between">
                        <span className="font-medium">{brand.brand}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-2 bg-green-500 rounded-full"
                              style={{ width: `${(brand.count / (stats?.totalCars || 1)) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{brand.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5" />
                    <span>Car Types Distribution</span>
                  </CardTitle>
                  <CardDescription>Distribution of car types in your fleet</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats?.carTypes.map((type) => (
                      <div key={type.type} className="flex items-center justify-between">
                        <span className="font-medium">{type.type}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-2 bg-blue-500 rounded-full"
                              style={{ width: `${(type.count / (stats?.totalCars || 1)) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{type.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5" />
                    <span>AI Recommendations</span>
                  </CardTitle>
                  <CardDescription>Intelligent insights for fleet optimization</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                      <Zap className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-900">
                        Consider adding more electric vehicles - 25% increase in demand detected
                      </p>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                      <Star className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-green-900">
                        BMW X5 M is your highest-rated vehicle - consider expanding BMW fleet
                      </p>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-yellow-900">
                        Porsche 911 needs maintenance - schedule service within 2 weeks
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="h-5 w-5" />
                    <span>Performance Metrics</span>
                  </CardTitle>
                  <CardDescription>Key performance indicators for your fleet</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Fleet Utilization</span>
                      <span className="text-sm text-gray-600">75%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Average Daily Revenue</span>
                      <span className="text-sm text-gray-600">{formatCurrency(1250)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Customer Satisfaction</span>
                      <span className="text-sm text-gray-600">4.8/5.0</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Maintenance Cost</span>
                      <span className="text-sm text-gray-600">{formatCurrency(8500)}/month</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Car Details Dialog */}
        <Dialog open={showCarDetails} onOpenChange={setShowCarDetails}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Car Details</DialogTitle>
              <DialogDescription>
                Detailed information about {selectedCar?.brand} {selectedCar?.model}
              </DialogDescription>
            </DialogHeader>
            {selectedCar && (
              <div className="space-y-6">
                <div className="relative">
                  <Image
                    src={selectedCar.image}
                    alt={`${selectedCar.brand} ${selectedCar.model}`}
                    width={600}
                    height={300}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className={getStatusColor(selectedCar.isAvailable)}>
                      {selectedCar.isAvailable ? 'Available' : 'Rented'}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Brand & Model</Label>
                    <p className="text-sm text-gray-600">
                      {selectedCar.brand} {selectedCar.model}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Year</Label>
                    <p className="text-sm text-gray-600">{selectedCar.year}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Color</Label>
                    <p className="text-sm text-gray-600">{selectedCar.color}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Daily Rate</Label>
                    <p className="text-sm text-gray-600">{formatCurrency(selectedCar.dailyRate)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Plate Number</Label>
                    <p className="text-sm text-gray-600 font-mono">{selectedCar.plateNumber}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">VIN</Label>
                    <p className="text-sm text-gray-600 font-mono">{selectedCar.vin}</p>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Features</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedCar.features.map((feature) => (
                      <div key={feature} className="flex items-center text-sm text-gray-600">
                        <div className="w-1.5 h-1.5 bg-green-600 rounded-full mr-2"></div>
                        {feature}
                      </div>
                    ))}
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
