'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollReveal } from "@/components/scroll-reveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Lock, 
  Car, 
  Calendar, 
  MapPin, 
  User, 
  Mail, 
  Phone,
  Brain,
  CheckCircle,
  AlertCircle,
  Shield,
  Clock
} from "lucide-react";
import { useAuth } from '@/hooks/use-auth';
import { apiClient, Booking, Car as CarType } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';

interface PaymentFormData {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  billingAddress: string;
  city: string;
  postalCode: string;
  country: string;
}

export default function PaymentPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentForm, setPaymentForm] = useState<PaymentFormData>({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: '',
    city: '',
    postalCode: '',
    country: 'US',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/payment');
      return;
    }

    const bookingId = searchParams.get('bookingId');
    if (bookingId) {
      loadBookingDetails(bookingId);
    } else {
      setError('No booking ID provided');
      setIsLoading(false);
    }
  }, [isAuthenticated, searchParams]);

  const loadBookingDetails = async (bookingId: string) => {
    try {
      setIsLoading(true);
      const bookingData = await apiClient.getBookingById(bookingId);
      setBooking(bookingData);
      
      // Pre-fill cardholder name if user data is available
      if (user) {
        setPaymentForm(prev => ({
          ...prev,
          cardholderName: `${user.firstName} ${user.lastName}`,
        }));
      }
    } catch (error: any) {
      setError(error.message || 'Failed to load booking details');
      toast.error('Failed to load booking details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof PaymentFormData, value: string) => {
    setPaymentForm(prev => ({ ...prev, [field]: value }));
  };

  const formatCardNumber = (value: string) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    // Add spaces every 4 digits
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    return formatted.substring(0, 19); // Limit to 16 digits + 3 spaces
  };

  const formatExpiryDate = (value: string) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    // Add slash after 2 digits
    if (digits.length >= 2) {
      return `${digits.substring(0, 2)}/${digits.substring(2, 4)}`;
    }
    return digits;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    handleInputChange('cardNumber', formatted);
  };

  const handleExpiryDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiryDate(e.target.value);
    handleInputChange('expiryDate', formatted);
  };

  const isFormValid = () => {
    return (
      paymentForm.cardNumber.replace(/\s/g, '').length === 16 &&
      paymentForm.expiryDate.length === 5 &&
      paymentForm.cvv.length >= 3 &&
      paymentForm.cardholderName.trim() !== '' &&
      paymentForm.billingAddress.trim() !== '' &&
      paymentForm.city.trim() !== '' &&
      paymentForm.postalCode.trim() !== ''
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;

    setIsProcessing(true);
    setError('');

    try {
      // Create payment intent
      const paymentIntent = await apiClient.createPaymentIntent(booking.id);
      
      // Simulate payment processing (in real implementation, use Stripe Elements)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Payment successful!', {
        description: 'Your booking has been confirmed. Check your email for details.',
      });
      
      // Redirect to confirmation page
      router.push(`/booking/confirmation?bookingId=${booking.id}`);
    } catch (error: any) {
      setError(error.message || 'Payment failed');
      toast.error(error.message || 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link href="/dashboard">
            <Button>Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!booking) return null;

  const startDate = new Date(booking.startDate);
  const endDate = new Date(booking.endDate);
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-600 py-16">
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Lock className="h-5 w-5 text-white" />
              <span className="text-white font-medium">Secure Payment</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Complete Your Payment
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Your booking is almost complete. Secure payment powered by industry-leading encryption.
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
              <p className="font-medium">Payment Error:</p>
            </div>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-16">
        <form onSubmit={handleSubmit} className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Booking Summary */}
            <div className="lg:col-span-1">
              <ScrollReveal>
                <Card className="sticky top-8 border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Car className="h-5 w-5 text-green-600" />
                      <span>Booking Summary</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Car Details */}
                    {booking.car && (
                      <div>
                        <div className="relative">
                          <Image
                            src={booking.car.image || '/placeholder.svg'}
                            alt={`${booking.car.brand} ${booking.car.model}`}
                            width={300}
                            height={200}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                            Confirmed
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <h3 className="text-xl font-bold text-gray-900">
                            {booking.car.brand} {booking.car.model}
                          </h3>
                          <p className="text-gray-600">{booking.car.type} • {booking.car.year}</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Booking Details */}
                    <Separator />
                    
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <Calendar className="h-4 w-4 text-green-600 mt-1" />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">Pickup</p>
                          <p className="text-sm text-gray-600">
                            {startDate.toLocaleDateString()} at {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <Clock className="h-4 w-4 text-green-600 mt-1" />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">Return</p>
                          <p className="text-sm text-gray-600">
                            {endDate.toLocaleDateString()} at {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <MapPin className="h-4 w-4 text-green-600 mt-1" />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">Location</p>
                          <p className="text-sm text-gray-600">{booking.pickupLocation}</p>
                          {booking.dropoffLocation && booking.dropoffLocation !== booking.pickupLocation && (
                            <p className="text-sm text-gray-600">Return: {booking.dropoffLocation}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Price Breakdown */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Daily Rate:</span>
                        <span className="font-medium">${booking.car?.dailyRate || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{totalDays} {totalDays === 1 ? 'day' : 'days'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-medium">${booking.totalAmount}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Taxes & Fees:</span>
                        <span className="font-medium">$0</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between items-center text-lg font-bold text-green-600">
                        <span>Total:</span>
                        <span>${booking.totalAmount}</span>
                      </div>
                    </div>
                    
                    {/* Security Badge */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-5 w-5 text-green-600" />
                        <span className="font-medium text-green-700">Secure Payment</span>
                      </div>
                      <p className="text-sm text-green-600 mt-1">
                        Your payment information is encrypted and secure
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            </div>

            {/* Payment Form */}
            <div className="lg:col-span-2">
              <ScrollReveal>
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <CreditCard className="h-5 w-5 text-green-600" />
                      <span>Payment Information</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Payment Method */}
                    <div>
                      <Label className="text-base font-medium text-gray-900 mb-4 block">
                        Payment Method
                      </Label>
                      <div className="border border-gray-300 rounded-lg p-4 bg-white">
                        <div className="flex items-center space-x-3">
                          <CreditCard className="h-5 w-5 text-green-600" />
                          <span className="font-medium">Credit/Debit Card</span>
                          <Badge variant="secondary">Recommended</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Card Information */}
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="cardNumber" className="text-sm font-medium text-gray-700">
                          Card Number
                        </Label>
                        <Input
                          id="cardNumber"
                          type="text"
                          value={paymentForm.cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="1234 5678 9012 3456"
                          className="mt-1 h-12"
                          maxLength={19}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="expiryDate" className="text-sm font-medium text-gray-700">
                            Expiry Date
                          </Label>
                          <Input
                            id="expiryDate"
                            type="text"
                            value={paymentForm.expiryDate}
                            onChange={handleExpiryDateChange}
                            placeholder="MM/YY"
                            className="mt-1 h-12"
                            maxLength={5}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="cvv" className="text-sm font-medium text-gray-700">
                            CVV
                          </Label>
                          <Input
                            id="cvv"
                            type="text"
                            value={paymentForm.cvv}
                            onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, '').substring(0, 4))}
                            placeholder="123"
                            className="mt-1 h-12"
                            maxLength={4}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="cardholderName" className="text-sm font-medium text-gray-700">
                          Cardholder Name
                        </Label>
                        <Input
                          id="cardholderName"
                          type="text"
                          value={paymentForm.cardholderName}
                          onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                          placeholder="John Doe"
                          className="mt-1 h-12"
                          required
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Billing Address */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900">Billing Address</h3>
                      
                      <div>
                        <Label htmlFor="billingAddress" className="text-sm font-medium text-gray-700">
                          Street Address
                        </Label>
                        <Input
                          id="billingAddress"
                          type="text"
                          value={paymentForm.billingAddress}
                          onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                          placeholder="123 Main Street"
                          className="mt-1 h-12"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="city" className="text-sm font-medium text-gray-700">
                            City
                          </Label>
                          <Input
                            id="city"
                            type="text"
                            value={paymentForm.city}
                            onChange={(e) => handleInputChange('city', e.target.value)}
                            placeholder="New York"
                            className="mt-1 h-12"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="postalCode" className="text-sm font-medium text-gray-700">
                            Postal Code
                          </Label>
                          <Input
                            id="postalCode"
                            type="text"
                            value={paymentForm.postalCode}
                            onChange={(e) => handleInputChange('postalCode', e.target.value)}
                            placeholder="10001"
                            className="mt-1 h-12"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Terms and Security */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="flex items-start space-x-3">
                        <Shield className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                        <div className="text-sm text-gray-600">
                          <p className="font-medium text-gray-900 mb-2">Security & Terms</p>
                          <p>
                            By completing this payment, you agree to our{' '}
                            <Link href="/terms" className="text-green-600 hover:text-green-700 font-medium">
                              Terms of Service
                            </Link>{' '}
                            and{' '}
                            <Link href="/privacy" className="text-green-600 hover:text-green-700 font-medium">
                              Privacy Policy
                            </Link>
                            . Your payment information is encrypted and secure.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-6">
                      <Link href={`/booking?carId=${booking.carId}`} className="flex-1">
                        <Button type="button" variant="outline" className="w-full h-12">
                          Back to Booking
                        </Button>
                      </Link>
                      <Button
                        type="submit"
                        disabled={isProcessing || !isFormValid()}
                        className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Processing Payment...</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <Lock className="h-4 w-4" />
                            <span>Complete Payment - ${booking.totalAmount}</span>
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