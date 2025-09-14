'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ScrollReveal } from '@/components/scroll-reveal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Car, apiClient } from '@/lib/api';
import { useAuth } from '@/hooks/use-auth';
import { Lazy3DViewer, LazyARPreview } from '@/components/lazy-loader';
import {
  ArrowLeft, Calendar, Star, Users, Car as CarIcon, Fuel, Settings,
  Heart, Share2, Eye, Camera, CheckCircle, CreditCard, AlertCircle,
  Loader2, Info, Shield, Wrench
} from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';

export default function CarDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [bookingData, setBookingData] = useState({
    startDate: '',
    endDate: '',
    pickupLocation: '',
    dropoffLocation: ''
  });
  const [isBooking, setIsBooking] = useState(false);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [totalDays, setTotalDays] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [view3D, setView3D] = useState(false);
  const [viewAR, setViewAR] = useState(false);

  useEffect(() => {
    if (params?.id) {
      loadCarDetails(params.id as string);
    }
  }, [params?.id]);

  useEffect(() => {
    calculateBookingCost();
  }, [bookingData.startDate, bookingData.endDate, car]);

  const loadCarDetails = async (carId: string) => {
    try {
      setLoading(true);
      const carData = await apiClient.getCarById(carId);
      setCar(carData);
    } catch (error: any) {
      setError(error.message || 'Failed to load car details');
      toast.error('Failed to load car details');
    } finally {
      setLoading(false);
    }
  };

  const calculateBookingCost = () => {
    if (bookingData.startDate && bookingData.endDate && car) {
      const start = new Date(bookingData.startDate);
      const end = new Date(bookingData.endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      
      if (days > 0) {
        setTotalDays(days);
        setTotalCost(days * car.dailyRate);
      }
    }
  };

  const checkAvailability = async () => {
    if (!car || !bookingData.startDate || !bookingData.endDate) {
      toast.error('Please select both start and end dates');
      return;
    }

    try {
      const available = await apiClient.getCarAvailability(
        car.id,
        bookingData.startDate,
        bookingData.endDate
      );
      setIsAvailable(available);
      setAvailabilityChecked(true);
      
      toast.success(available ? 'Car is available!' : 'Car is not available');
    } catch (error: any) {
      toast.error('Failed to check availability');
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    if (!availabilityChecked || !isAvailable || !bookingData.pickupLocation || !bookingData.dropoffLocation) {
      toast.error('Please complete all booking details');
      return;
    }

    try {
      setIsBooking(true);
      await apiClient.createBooking({
        carId: car!.id,
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
        pickupLocation: bookingData.pickupLocation,
        dropoffLocation: bookingData.dropoffLocation
      });
      
      toast.success('Booking created successfully!');
      router.push('/dashboard?tab=bookings');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setIsBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
          <p className="text-gray-600">Loading car details...</p>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Car Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The requested car could not be found.'}</p>
          <Button onClick={() => router.push('/cars')} className="bg-green-600 hover:bg-green-700">
            Browse All Cars
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {car.brand} {car.model} ({car.year})
                </h1>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>{car.averageRating} ({car.totalReviews} reviews)</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => setIsFavorite(!isFavorite)}>
                <Heart className={`h-4 w-4 mr-2 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                Favorite
              </Button>
              <Button variant="outline" size="sm" onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success('Link copied!');
              }}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images and Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Main Image Gallery */}
            <ScrollReveal>
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative aspect-video bg-gray-100">
                    {car.image ? (
                      <Image
                        src={car.image}
                        alt={`${car.brand} ${car.model}`}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <CarIcon className="h-24 w-24 text-gray-400" />
                      </div>
                    )}
                    
                    {/* View Controls */}
                    <div className="absolute top-4 right-4 flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => setView3D(true)}
                        className="bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        3D View
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setViewAR(true)}
                        className="bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm"
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        AR View
                      </Button>
                    </div>
                    
                    {/* Availability Badge */}
                    <div className="absolute top-4 left-4">
                      <Badge variant={car.isAvailable ? 'default' : 'destructive'} className={car.isAvailable ? 'bg-green-600' : ''}>
                        {car.isAvailable ? 'Available' : 'Not Available'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>

            {/* Car Details Tabs */}
            <ScrollReveal>
              <Card>
                <CardContent className="p-6">
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="specs">Specifications</TabsTrigger>
                      <TabsTrigger value="features">Features</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="overview" className="mt-6 space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                        <p className="text-gray-600 leading-relaxed">{car.description}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <Users className="h-8 w-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold text-gray-900">{car.seats}</div>
                          <div className="text-sm text-gray-600">Seats</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <Fuel className="h-8 w-8 mx-auto mb-2 text-green-600" />
                          <div className="text-lg font-bold text-gray-900">{car.fuelType}</div>
                          <div className="text-sm text-gray-600">Fuel Type</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <Settings className="h-8 w-8 mx-auto mb-2 text-green-600" />
                          <div className="text-lg font-bold text-gray-900">{car.transmission}</div>
                          <div className="text-sm text-gray-600">Transmission</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <CarIcon className="h-8 w-8 mx-auto mb-2 text-green-600" />
                          <div className="text-lg font-bold text-gray-900">{car.mileage.toLocaleString()}</div>
                          <div className="text-sm text-gray-600">Miles</div>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="specs" className="mt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <h4 className="font-semibold text-gray-900">Engine & Performance</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Engine:</span>
                              <span className="font-medium">{car.specs.engine}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Horsepower:</span>
                              <span className="font-medium">{car.specs.horsepower} HP</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Top Speed:</span>
                              <span className="font-medium">{car.specs.topSpeed} km/h</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <h4 className="font-semibold text-gray-900">Dimensions</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Length:</span>
                              <span className="font-medium">{car.specs.dimensions.length} mm</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Width:</span>
                              <span className="font-medium">{car.specs.dimensions.width} mm</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Weight:</span>
                              <span className="font-medium">{car.specs.weight} kg</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="features" className="mt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {car.features.map((feature, index) => (
                          <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                            <span className="text-gray-900">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>

          {/* Right Column - Booking */}
          <div className="space-y-6">
            {/* Price Card */}
            <ScrollReveal>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Book This Car</span>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-green-600">${car.dailyRate}</div>
                      <div className="text-sm text-gray-600">per day</div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Date Selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={bookingData.startDate}
                        onChange={(e) => setBookingData(prev => ({ ...prev, startDate: e.target.value }))}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={bookingData.endDate}
                        onChange={(e) => setBookingData(prev => ({ ...prev, endDate: e.target.value }))}
                        min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>
                  
                  {/* Location Selection */}
                  <div>
                    <Label htmlFor="pickupLocation">Pickup Location</Label>
                    <Input
                      id="pickupLocation"
                      placeholder="Enter pickup location"
                      value={bookingData.pickupLocation}
                      onChange={(e) => setBookingData(prev => ({ ...prev, pickupLocation: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="dropoffLocation">Drop-off Location</Label>
                    <Input
                      id="dropoffLocation"
                      placeholder="Enter drop-off location"
                      value={bookingData.dropoffLocation}
                      onChange={(e) => setBookingData(prev => ({ ...prev, dropoffLocation: e.target.value }))}
                    />
                  </div>
                  
                  {/* Cost Breakdown */}
                  {totalDays > 0 && (
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Duration:</span>
                        <span>{totalDays} day{totalDays > 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>Total Cost:</span>
                        <span className="text-green-600">${totalCost}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Availability Check */}
                  <Button
                    onClick={checkAvailability}
                    disabled={!bookingData.startDate || !bookingData.endDate}
                    className="w-full"
                    variant="outline"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Check Availability
                  </Button>
                  
                  {availabilityChecked && (
                    <div className={`p-3 rounded-lg flex items-center space-x-2 ${
                      isAvailable ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                    }`}>
                      {isAvailable ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <AlertCircle className="h-5 w-5" />
                      )}
                      <span className="text-sm font-medium">
                        {isAvailable ? 'Available for selected dates' : 'Not available for selected dates'}
                      </span>
                    </div>
                  )}
                  
                  {/* Book Now Button */}
                  <Button
                    onClick={handleBooking}
                    disabled={!availabilityChecked || !isAvailable || isBooking || !car.isAvailable}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    {isBooking ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Book Now
                      </>
                    )}
                  </Button>
                  
                  {!isAuthenticated && (
                    <p className="text-sm text-gray-600 text-center">
                      <button
                        onClick={() => router.push('/auth/login?redirect=' + encodeURIComponent(window.location.pathname))}
                        className="text-green-600 hover:underline"
                      >
                        Login
                      </button>
                      {' '}to book this car
                    </p>
                  )}
                </CardContent>
              </Card>
            </ScrollReveal>

            {/* Car Info Card */}
            <ScrollReveal>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Info className="h-5 w-5 mr-2 text-green-600" />
                    Vehicle Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Color:</span>
                    <span className="font-medium">{car.color}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Plate Number:</span>
                    <span className="font-medium">{car.plateNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium">{car.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Doors:</span>
                    <span className="font-medium">{car.doors}</span>
                  </div>
                  <div className="flex items-center space-x-2 pt-2">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-600">Fully insured & maintained</span>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* 3D Viewer Modal */}
      {view3D && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl h-[80vh] relative">
            <Button
              onClick={() => setView3D(false)}
              className="absolute top-4 right-4 z-10"
              variant="outline"
              size="sm"
            >
              Close
            </Button>
            <Lazy3DViewer carModel={`${car.brand}_${car.model}`} />
          </div>
        </div>
      )}

      {/* AR Viewer Modal */}
      {viewAR && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl h-[80vh] relative">
            <Button
              onClick={() => setViewAR(false)}
              className="absolute top-4 right-4 z-10"
              variant="outline"
              size="sm"
            >
              Close
            </Button>
            <LazyARPreview carModel={`${car.brand}_${car.model}`} />
          </div>
        </div>
      )}
    </div>
  );
}