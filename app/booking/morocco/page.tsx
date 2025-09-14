'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollReveal } from "@/components/scroll-reveal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Brain, Globe, MapPin, Star, Shield, CheckCircle, ArrowLeft } from "lucide-react"
import { useAuth, withAuth } from '@/hooks/use-auth'
import { apiClient, Car as CarType } from '@/lib/api'
import { MoroccoBookingForm } from '@/components/morocco-booking'
import { toast } from 'sonner'
import Image from 'next/image'
import Link from 'next/link'

interface MoroccoBookingData {
  carId: string;
  regionId: string;
  cityId: string;
  startDate: string;
  endDate: string;
  deliveryType: 'pickup' | 'delivery';
  pickupLocation: string;
  dropoffLocation: string;
  paymentMethod: string;
  totalPrice: number;
  language: 'ar' | 'fr' | 'en';
}

function MoroccoBookingPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCarLoading, setIsCarLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/booking/morocco');
      return;
    }

    const carId = searchParams.get('carId');
    if (carId) {
      loadCarDetails(carId);
    } else {
      setIsCarLoading(false);
    }
  }, [isAuthenticated, searchParams]);

  const loadCarDetails = async (carId: string) => {
    try {
      setIsCarLoading(true);
      const car = await apiClient.getCarById(carId);
      setSelectedCar(car);
    } catch (error: any) {
      setError('Failed to load car details');
      toast.error('Failed to load car details');
    } finally {
      setIsCarLoading(false);
    }
  };

  const handleMoroccoBookingSubmit = async (bookingData: MoroccoBookingData) => {
    setIsLoading(true);

    try {
      // Create booking with all required fields and Morocco info in notes
      const moroccoInfo = `Morocco Booking - Region: ${bookingData.regionId}, City: ${bookingData.cityId}, Language: ${bookingData.language}, Delivery: ${bookingData.deliveryType}, Payment: ${bookingData.paymentMethod}, Total: ${bookingData.totalPrice} MAD`;
      
      const booking = await apiClient.createBooking({
        carId: bookingData.carId,
        startDate: `${bookingData.startDate}T10:00:00`,
        endDate: `${bookingData.endDate}T10:00:00`,
        pickupLocation: bookingData.pickupLocation,
        dropoffLocation: bookingData.dropoffLocation || bookingData.pickupLocation,
        pickupTime: '10:00',
        dropoffTime: '10:00',
        driverInfo: {
          name: user?.firstName + ' ' + user?.lastName || 'Morocco Customer',
          licenseNumber: 'TBD',
          licenseExpiry: '2025-12-31',
          phoneNumber: user?.phoneNumber || 'TBD'
        },
        emergencyContact: {
          name: 'Emergency Contact',
          relationship: 'Family',
          phoneNumber: user?.phoneNumber || 'TBD'
        },
        extras: {
          insurance: false,
          gps: true,
          childSeat: false,
          additionalDriver: false
        },
        notes: moroccoInfo
      });

      toast.success('Morocco booking created successfully!');
      
      // Redirect to payment with Morocco context
      router.push(`/payment?bookingId=${booking.id}&morocco=true`);
    } catch (error: any) {
      setError(error.message || 'Booking failed');
      toast.error(error.message || 'Morocco booking failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (isCarLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-green-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading Morocco booking system...</p>
        </div>
      </div>
    );
  }

  if (error && !selectedCar) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-green-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link href="/cars">
            <Button className="bg-red-600 hover:bg-red-700 text-white">
              Browse Cars
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-green-50 to-red-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-red-600 via-red-700 to-green-600 py-16">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Globe className="h-5 w-5 text-white" />
              <span className="text-white font-medium">المغرب • Maroc • Morocco</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              حجز السيارات في المغرب
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-4">
              Réservation de voitures au Maroc avec service régional complet
            </p>
            <p className="text-lg text-white/80 max-w-3xl mx-auto">
              Car Rental in Morocco with comprehensive regional coverage and local payment options
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Navigation */}
      <div className="container mx-auto px-4 py-4">
        <Link 
          href="/cars" 
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-red-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Cars</span>
        </Link>
      </div>

      {/* Morocco Features Banner */}
      <div className="container mx-auto px-4 py-8">
        <ScrollReveal>
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <MapPin className="h-6 w-6 text-red-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">All Regions</h3>
                  <p className="text-sm text-gray-600">جميع المناطق المغربية</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Globe className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">3 Languages</h3>
                  <p className="text-sm text-gray-600">عربي • français • English</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Local Payments</h3>
                  <p className="text-sm text-gray-600">CMI • Wafa Cash • Orange Money</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Star className="h-6 w-6 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Premium Service</h3>
                  <p className="text-sm text-gray-600">خدمة متميزة في كل مدينة</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Main Booking Section */}
      <div className="container mx-auto px-4 pb-16">
        {selectedCar ? (
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Car Details Sidebar */}
            <div className="lg:col-span-1">
              <ScrollReveal>
                <Card className="sticky top-8 border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="h-5 w-5 text-red-600" />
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
                      <div className="absolute top-2 right-2 bg-gradient-to-r from-red-500 to-green-500 text-white text-xs px-2 py-1 rounded-full">
                        Morocco Ready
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
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{selectedCar.seats} seats</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{selectedCar.doors} doors</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{selectedCar.luggage} bags</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{selectedCar.fuelType}</span>
                      </div>
                    </div>
                    
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Base Rate:</span>
                        <span className="font-semibold">${selectedCar.dailyRate}/day</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        <p>✓ Morocco regional pricing applies</p>
                        <p>✓ VAT and local taxes included</p>
                        <p>✓ Delivery options available</p>
                      </div>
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

            {/* Morocco Booking Form */}
            <div className="lg:col-span-3">
              <ScrollReveal>
                <MoroccoBookingForm
                  carId={selectedCar.id}
                  basePrice={selectedCar.dailyRate}
                  onBookingSubmit={handleMoroccoBookingSubmit}
                />
              </ScrollReveal>
            </div>
          </div>
        ) : (
          // No car selected - show car selection prompt
          <div className="text-center py-16">
            <ScrollReveal>
              <Card className="max-w-2xl mx-auto border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Globe className="h-8 w-8 text-red-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Select a Car for Morocco
                  </h2>
                  <p className="text-gray-600 mb-6">
                    Choose from our premium fleet available throughout Morocco with regional pricing and local payment options.
                  </p>
                  <div className="space-y-4">
                    <Link href="/cars">
                      <Button className="bg-gradient-to-r from-red-600 to-green-600 hover:from-red-700 hover:to-green-700 text-white px-8 py-3">
                        Browse Available Cars
                      </Button>
                    </Link>
                    <p className="text-sm text-gray-500">
                      All cars are available for Morocco bookings with regional delivery
                    </p>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        )}
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Morocco Booking</h3>
              <p className="text-gray-600">Setting up your regional rental...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default withAuth(MoroccoBookingPage);