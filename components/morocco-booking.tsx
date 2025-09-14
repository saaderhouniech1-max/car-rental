'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, MapPin, CreditCard, Calculator, Globe, Clock, Truck } from 'lucide-react';
import { moroccoRegionalService, MoroccanCity, MoroccanRegion } from '@/lib/morocco-regional';

interface MoroccoBookingProps {
  carId: string;
  basePrice: number;
  onBookingSubmit: (bookingData: MoroccoBookingData) => void;
}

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

export function MoroccoBookingForm({ carId, basePrice, onBookingSubmit }: MoroccoBookingProps) {
  const [language, setLanguage] = useState<'ar' | 'fr' | 'en'>('en');
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [deliveryType, setDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);

  const [regions, setRegions] = useState<MoroccanRegion[]>([]);
  const [cities, setCities] = useState<MoroccanCity[]>([]);
  const [pricing, setPricing] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  const translations = {
    en: {
      bookingTitle: 'Morocco Car Booking',
      location: 'Location',
      selectRegion: 'Select Region',
      selectCity: 'Select City',
      dates: 'Rental Dates',
      startDate: 'Start Date',
      endDate: 'End Date',
      delivery: 'Delivery Options',
      pickup: 'Pickup at Location',
      deliveryToAddress: 'Delivery to Address',
      pickupLocation: 'Pickup Location',
      dropoffLocation: 'Drop-off Location',
      payment: 'Payment Method',
      selectPayment: 'Select Payment Method',
      priceBreakdown: 'Price Breakdown',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery Fee',
      vat: 'VAT (20%)',
      localTax: 'Local Tax',
      total: 'Total',
      bookNow: 'Book Now',
      language: 'Language',
      calculating: 'Calculating...',
      days: 'days',
      mad: 'MAD'
    },
    fr: {
      bookingTitle: 'Réservation de Voiture au Maroc',
      location: 'Localisation',
      selectRegion: 'Sélectionner la Région',
      selectCity: 'Sélectionner la Ville',
      dates: 'Dates de Location',
      startDate: 'Date de Début',
      endDate: 'Date de Fin',
      delivery: 'Options de Livraison',
      pickup: 'Retrait sur Place',
      deliveryToAddress: 'Livraison à Domicile',
      pickupLocation: 'Lieu de Retrait',
      dropoffLocation: 'Lieu de Retour',
      payment: 'Méthode de Paiement',
      selectPayment: 'Sélectionner le Paiement',
      priceBreakdown: 'Détail des Prix',
      subtotal: 'Sous-total',
      deliveryFee: 'Frais de Livraison',
      vat: 'TVA (20%)',
      localTax: 'Taxe Locale',
      total: 'Total',
      bookNow: 'Réserver Maintenant',
      language: 'Langue',
      calculating: 'Calcul en cours...',
      days: 'jours',
      mad: 'MAD'
    },
    ar: {
      bookingTitle: 'حجز سيارة في المغرب',
      location: 'الموقع',
      selectRegion: 'اختر المنطقة',
      selectCity: 'اختر المدينة',
      dates: 'تواريخ الإيجار',
      startDate: 'تاريخ البداية',
      endDate: 'تاريخ النهاية',
      delivery: 'خيارات التسليم',
      pickup: 'الاستلام من الموقع',
      deliveryToAddress: 'التوصيل للعنوان',
      pickupLocation: 'مكان الاستلام',
      dropoffLocation: 'مكان الإرجاع',
      payment: 'طريقة الدفع',
      selectPayment: 'اختر طريقة الدفع',
      priceBreakdown: 'تفاصيل السعر',
      subtotal: 'المجموع الفرعي',
      deliveryFee: 'رسوم التوصيل',
      vat: 'ضريبة القيمة المضافة (20%)',
      localTax: 'الضريبة المحلية',
      total: 'المجموع الكلي',
      bookNow: 'احجز الآن',
      language: 'اللغة',
      calculating: 'جاري الحساب...',
      days: 'أيام',
      mad: 'درهم'
    }
  };

  const t = translations[language];

  useEffect(() => {
    const regionsData = moroccoRegionalService.getRegions();
    setRegions(regionsData);
    
    const methods = moroccoRegionalService.getPaymentMethods(true);
    setPaymentMethods(methods);
  }, []);

  useEffect(() => {
    if (selectedRegion) {
      const citiesData = moroccoRegionalService.getCitiesByRegion(selectedRegion);
      setCities(citiesData);
      setSelectedCity('');
    }
  }, [selectedRegion]);

  useEffect(() => {
    if (selectedRegion && selectedCity && startDate && endDate) {
      calculatePricing();
    }
  }, [selectedRegion, selectedCity, startDate, endDate, deliveryType]);

  const calculatePricing = () => {
    setIsCalculating(true);
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      
      if (days > 0) {
        const priceCalculation = moroccoRegionalService.calculateTotalPrice(
          basePrice,
          selectedRegion,
          selectedCity,
          days,
          deliveryType
        );
        setPricing(priceCalculation);
      }
    } catch (error) {
      console.error('Pricing calculation error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSubmit = () => {
    if (!pricing) return;
    
    const bookingData: MoroccoBookingData = {
      carId,
      regionId: selectedRegion,
      cityId: selectedCity,
      startDate,
      endDate,
      deliveryType,
      pickupLocation,
      dropoffLocation,
      paymentMethod,
      totalPrice: pricing.total,
      language
    };
    
    onBookingSubmit(bookingData);
  };

  const isFormValid = () => {
    return selectedRegion && selectedCity && startDate && endDate && 
           pickupLocation && paymentMethod && pricing;
  };

  const getLocalizedRegions = () => {
    return moroccoRegionalService.getLocalizedContent(language).regions;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-red-500 to-green-500 text-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center space-x-2">
                <Globe className="h-6 w-6" />
                <span>{t.bookingTitle}</span>
              </CardTitle>
            </div>
            <div className="flex items-center space-x-2">
              <Label className="text-white">{t.language}:</Label>
              <Select value={language} onValueChange={(value: 'ar' | 'fr' | 'en') => setLanguage(value)}>
                <SelectTrigger className="w-32 bg-white text-gray-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Location Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-red-500" />
                <span>{t.location}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>{t.selectRegion}</Label>
                  <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.selectRegion} />
                    </SelectTrigger>
                    <SelectContent>
                      {getLocalizedRegions().map((region) => (
                        <SelectItem key={region.id} value={region.id}>
                          {region.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>{t.selectCity}</Label>
                  <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedRegion}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.selectCity} />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map((city) => (
                        <SelectItem key={city.id} value={city.id}>
                          {language === 'ar' ? city.nameAr : language === 'fr' ? city.nameFr : city.name}
                          <Badge className="ml-2" variant="outline">
                            {city.deliveryZone}
                          </Badge>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-blue-500" />
                <span>{t.dates}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>{t.startDate}</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <Label>{t.endDate}</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Truck className="h-5 w-5 text-green-500" />
                <span>{t.delivery}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  variant={deliveryType === 'pickup' ? 'default' : 'outline'}
                  onClick={() => setDeliveryType('pickup')}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                >
                  <MapPin className="h-6 w-6" />
                  <span>{t.pickup}</span>
                </Button>
                <Button
                  variant={deliveryType === 'delivery' ? 'default' : 'outline'}
                  onClick={() => setDeliveryType('delivery')}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                >
                  <Truck className="h-6 w-6" />
                  <span>{t.deliveryToAddress}</span>
                </Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label>{t.pickupLocation}</Label>
                  <Input
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder={t.pickupLocation}
                  />
                </div>
                {deliveryType === 'delivery' && (
                  <div>
                    <Label>{t.dropoffLocation}</Label>
                    <Input
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      placeholder={t.dropoffLocation}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-purple-500" />
                <span>{t.payment}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder={t.selectPayment} />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{method.name}</span>
                        <Badge variant="outline">{method.fees}% fees</Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="h-5 w-5 text-orange-500" />
                <span>{t.priceBreakdown}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isCalculating ? (
                <div className="text-center py-8">
                  <Clock className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-500" />
                  <p className="text-gray-600">{t.calculating}</p>
                </div>
              ) : pricing ? (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>{t.subtotal} ({pricing.breakdown.days} {t.days})</span>
                    <span>{pricing.subtotal.toFixed(2)} {t.mad}</span>
                  </div>
                  
                  {pricing.deliveryFee > 0 && (
                    <div className="flex justify-between">
                      <span>{t.deliveryFee}</span>
                      <span>{pricing.deliveryFee.toFixed(2)} {t.mad}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span>{t.vat}</span>
                    <span>{pricing.vatAmount.toFixed(2)} {t.mad}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span>{t.localTax}</span>
                    <span>{pricing.localTaxAmount.toFixed(2)} {t.mad}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-bold">
                    <span>{t.total}</span>
                    <span className="text-green-600">{pricing.total.toFixed(2)} {t.mad}</span>
                  </div>
                  
                  <div className="text-xs text-gray-500 mt-2">
                    <p>{pricing.breakdown.region} - {pricing.breakdown.city}</p>
                    <p>Zone: {pricing.breakdown.deliveryZone}</p>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  {t.selectRegion}
                </p>
              )}
              
              <Button
                onClick={handleSubmit}
                disabled={!isFormValid()}
                className="w-full bg-gradient-to-r from-red-500 to-green-500 hover:from-red-600 hover:to-green-600 text-white font-bold py-3"
              >
                {t.bookNow}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}