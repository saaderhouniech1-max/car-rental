'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollReveal } from "@/components/scroll-reveal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, MapPin, Clock, CreditCard, User, Phone, Mail, Brain, Car, AlertCircle, CheckCircle } from "lucide-react"
import { useAuth, withAuth } from '@/hooks/use-auth'
import { apiClient, Car as CarType } from '@/lib/api'
import Image from 'next/image'
import Link from 'next/link'
import { toast } from 'sonner'

interface BookingData {
  carId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  pickupLocation: string;
  dropoffLocation: string;
  notes: string;
  totalDays: number;
  totalAmount: number;
}

function BookingPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCarLoading, setIsCarLoading] = useState(true);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: Car Selection, 2: Booking Details, 3: Confirmation
  const [bookingData, setBookingData] = useState<BookingData>({
    carId: '',
    startDate: '',
    endDate: '',
    startTime: '10:00',
    endTime: '10:00',
    pickupLocation: '',
    dropoffLocation: '',
    notes: '',
    totalDays: 1,
    totalAmount: 0,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/booking');
      return;
    }

    const carId = searchParams.get('carId');
    if (carId) {
      // Check if the carId is a valid UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(carId)) {
        loadCarDetails(carId);
        setStep(2); // Skip car selection if carId is provided
      } else {
        // Invalid car ID format, redirect to cars page with a valid car
        const validCarId = '550e8400-e29b-41d4-a716-446655440101'; // Toyota Camry
        router.push(`/booking?carId=${validCarId}`);
        return;
      }
    } else {
      setIsCarLoading(false);
    }
  }, [isAuthenticated, searchParams]);

  useEffect(() => {
    calculateTotal();
  }, [bookingData.startDate, bookingData.endDate, selectedCar]);

  const loadCarDetails = async (carId: string) => {
    try {
      setIsCarLoading(true);
      const car = await apiClient.getCarById(carId);
      setSelectedCar(car);
      setBookingData(prev => ({ ...prev, carId }));
    } catch (error: any) {
      setError('Failed to load car details');
      toast.error('Failed to load car details');
    } finally {
      setIsCarLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!selectedCar || !bookingData.startDate || !bookingData.endDate) return;

    const start = new Date(bookingData.startDate);
    const end = new Date(bookingData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const dailyRate = selectedCar.dailyRate;
    const totalAmount = diffDays * dailyRate;

    setBookingData(prev => ({
      ...prev,
      totalDays: diffDays,
      totalAmount,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const booking = await apiClient.createBooking({
        carId: bookingData.carId,
        startDate: `${bookingData.startDate}T${bookingData.startTime}:00`,
        endDate: `${bookingData.endDate}T${bookingData.endTime}:00`,
        pickupLocation: bookingData.pickupLocation,
        dropoffLocation: bookingData.dropoffLocation || bookingData.pickupLocation,
      });

      // Redirect to payment
      router.push(`/payment?bookingId=${booking.id}`);
    } catch (error: any) {
      setError(error.message || 'Booking failed');
      toast.error(error.message || 'Booking failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof BookingData, value: string) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const isFormValid = () => {
    return (
      selectedCar &&
      bookingData.startDate &&
      bookingData.endDate &&
      bookingData.pickupLocation
    );
  };

  if (isCarLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading car details...</p>
        </div>
      </div>
    );
  }
  if (step === 1) {
    // Car selection step - redirect to cars page
    router.push('/cars');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-600 py-16">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Brain className="h-5 w-5 text-white" />
              <span className="text-white font-medium">AI-Powered Booking</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Complete Your Booking
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Secure your perfect ride with our intelligent booking system
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="container mx-auto px-4 py-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4" />
              <p className="font-medium">Error:</p>
            </div>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-16">
        <form onSubmit={handleSubmit} className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Car Details */}
            {selectedCar && (
              <div className="lg:col-span-1">
                <ScrollReveal>
                  <Card className="sticky top-8 border-0 shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Car className="h-5 w-5 text-green-600" />
                        <span>Selected Vehicle</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="relative">
                        <Image
                          src={selectedCar.image || '/placeholder.svg'}
                          alt={`${selectedCar.brand} ${selectedCar.model}`}
                          width={300}
                          height={200}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                          AI Pick
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {selectedCar.brand} {selectedCar.model}
                        </h3>
                        <p className="text-gray-600">{selectedCar.type} • {selectedCar.year}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-green-600" />
                          <span>{selectedCar.seats} seats</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Car className="h-4 w-4 text-green-600" />
                          <span>{selectedCar.doors} doors</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 bg-green-600 rounded" />
                          <span>{selectedCar.luggage} bags</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 bg-blue-600 rounded" />
                          <span>{selectedCar.fuelType}</span>
                        </div>
                      </div>
                      
                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-600">Daily Rate:</span>
                          <span className="font-semibold">${selectedCar.dailyRate}</span>
                        </div>
                        {bookingData.totalDays > 0 && (
                          <>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-gray-600">Days:</span>
                              <span className="font-semibold">{bookingData.totalDays}</span>
                            </div>
                            <div className="flex justify-between items-center text-lg font-bold text-green-600">
                              <span>Total:</span>
                              <span>${bookingData.totalAmount}</span>
                            </div>
                          </>
                        )}
                      </div>
                      
                      <Link href="/cars">
                        <Button variant="outline" className="w-full">
                          Change Vehicle
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </ScrollReveal>
              </div>
            )}

            {/* Booking Form */}
            <div className={selectedCar ? "lg:col-span-2" : "lg:col-span-3"}>
              <ScrollReveal>
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-green-600" />
                      <span>Booking Details</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Date and Time Selection */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="startDate" className="text-base font-medium text-gray-900 mb-2 block">
                            Pickup Date & Time
                          </Label>
                          <div className="flex gap-3">
                            <Input
                              id="startDate"
                              type="date"
                              value={bookingData.startDate}
                              onChange={(e) => handleInputChange('startDate', e.target.value)}
                              className="flex-1 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                              min={new Date().toISOString().split('T')[0]}
                              required
                            />
                            <Select value={bookingData.startTime} onValueChange={(value) => handleInputChange('startTime', value)}>
                              <SelectTrigger className="w-32 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from({ length: 24 }, (_, i) => {
                                  const hour = i.toString().padStart(2, '0');
                                  return (
                                    <SelectItem key={`${hour}:00`} value={`${hour}:00`}>
                                      {hour}:00
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="pickupLocation" className="text-base font-medium text-gray-900 mb-2 block">
                            Pickup Location
                          </Label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              id="pickupLocation"
                              value={bookingData.pickupLocation}
                              onChange={(e) => handleInputChange('pickupLocation', e.target.value)}
                              placeholder="Enter pickup location"
                              className="pl-10 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="endDate" className="text-base font-medium text-gray-900 mb-2 block">
                            Return Date & Time
                          </Label>
                          <div className="flex gap-3">
                            <Input
                              id="endDate"
                              type="date"
                              value={bookingData.endDate}
                              onChange={(e) => handleInputChange('endDate', e.target.value)}
                              className="flex-1 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                              min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                              required
                            />
                            <Select value={bookingData.endTime} onValueChange={(value) => handleInputChange('endTime', value)}>
                              <SelectTrigger className="w-32 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from({ length: 24 }, (_, i) => {
                                  const hour = i.toString().padStart(2, '0');
                                  return (
                                    <SelectItem key={`${hour}:00`} value={`${hour}:00`}>
                                      {hour}:00
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="dropoffLocation" className="text-base font-medium text-gray-900 mb-2 block">
                            Return Location
                          </Label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              id="dropoffLocation"
                              value={bookingData.dropoffLocation}
                              onChange={(e) => handleInputChange('dropoffLocation', e.target.value)}
                              placeholder="Same as pickup location"
                              className="pl-10 h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Additional Notes */}
                    <div>
                      <Label htmlFor="notes" className="text-base font-medium text-gray-900 mb-2 block">
                        Additional Notes (Optional)
                      </Label>
                      <Textarea
                        id="notes"
                        value={bookingData.notes}
                        onChange={(e) => handleInputChange('notes', e.target.value)}
                        placeholder="Any special requests or requirements?"
                        className="h-24 border-gray-300 focus:border-green-600 focus:ring-green-600"
                      />
                    </div>

                    {/* User Information */}
                    {user && (
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="flex items-center space-x-3">
                            <User className="h-4 w-4 text-green-600" />
                            <span className="text-gray-700">{user.firstName} {user.lastName}</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Mail className="h-4 w-4 text-green-600" />
                            <span className="text-gray-700">{user.email}</span>
                          </div>
                          {user.phoneNumber && (
                            <div className="flex items-center space-x-3">
                              <Phone className="h-4 w-4 text-green-600" />
                              <span className="text-gray-700">{user.phoneNumber}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-6">
                      <Link href="/cars" className="flex-1">
                        <Button type="button" variant="outline" className="w-full h-12">
                          Back to Cars
                        </Button>
                      </Link>
                      <Button
                        type="submit"
                        disabled={isLoading || !isFormValid()}
                        className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium disabled:opacity-50"
                      >
                        {isLoading ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Processing...</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <CreditCard className="h-4 w-4" />
                            <span>Proceed to Payment</span>
                          </div>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default withAuth(BookingPage);
