/**
 * Morocco Regional Service
 * Handles Morocco-specific regional features, pricing, and localization
 */

export interface MoroccanRegion {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  cities: MoroccanCity[];
  deliveryFeeMultiplier: number;
  isRemoteArea: boolean;
  localPartners: MoroccanPartner[];
}

export interface MoroccanCity {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  regionId: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  isCapital: boolean;
  deliveryZone: 'standard' | 'extended' | 'remote';
}

export interface MoroccanPartner {
  id: string;
  name: string;
  regionId: string;
  cityId: string;
  contactInfo: {
    phone: string;
    email: string;
    address: string;
    addressAr: string;
    addressFr: string;
  };
  services: string[];
  rating: number;
}

export interface MoroccanPricing {
  baseRate: number;
  currency: 'MAD';
  regionalMultiplier: number;
  deliveryFees: {
    standard: number;
    extended: number;
    remote: number;
  };
  taxes: {
    vat: number; // 20% VAT in Morocco
    localTax: number;
  };
}

class MoroccoRegionalService {
  private regions: MoroccanRegion[] = [
    {
      id: 'casablanca-settat',
      name: 'Casablanca-Settat',
      nameAr: 'الدار البيضاء - سطات',
      nameFr: 'Casablanca-Settat',
      deliveryFeeMultiplier: 1.0,
      isRemoteArea: false,
      cities: [
        {
          id: 'casablanca',
          name: 'Casablanca',
          nameAr: 'الدار البيضاء',
          nameFr: 'Casablanca',
          regionId: 'casablanca-settat',
          coordinates: { lat: 33.5731, lng: -7.5898 },
          isCapital: true,
          deliveryZone: 'standard'
        },
        {
          id: 'mohammedia',
          name: 'Mohammedia',
          nameAr: 'المحمدية',
          nameFr: 'Mohammedia',
          regionId: 'casablanca-settat',
          coordinates: { lat: 33.6866, lng: -7.3837 },
          isCapital: false,
          deliveryZone: 'standard'
        },
        {
          id: 'settat',
          name: 'Settat',
          nameAr: 'سطات',
          nameFr: 'Settat',
          regionId: 'casablanca-settat',
          coordinates: { lat: 33.0010, lng: -7.6164 },
          isCapital: false,
          deliveryZone: 'extended'
        }
      ],
      localPartners: []
    },
    {
      id: 'rabat-sale-kenitra',
      name: 'Rabat-Salé-Kénitra',
      nameAr: 'الرباط - سلا - القنيطرة',
      nameFr: 'Rabat-Salé-Kénitra',
      deliveryFeeMultiplier: 1.1,
      isRemoteArea: false,
      cities: [
        {
          id: 'rabat',
          name: 'Rabat',
          nameAr: 'الرباط',
          nameFr: 'Rabat',
          regionId: 'rabat-sale-kenitra',
          coordinates: { lat: 34.0209, lng: -6.8416 },
          isCapital: true,
          deliveryZone: 'standard'
        },
        {
          id: 'sale',
          name: 'Salé',
          nameAr: 'سلا',
          nameFr: 'Salé',
          regionId: 'rabat-sale-kenitra',
          coordinates: { lat: 34.0531, lng: -6.7985 },
          isCapital: false,
          deliveryZone: 'standard'
        },
        {
          id: 'kenitra',
          name: 'Kénitra',
          nameAr: 'القنيطرة',
          nameFr: 'Kénitra',
          regionId: 'rabat-sale-kenitra',
          coordinates: { lat: 34.2610, lng: -6.5802 },
          isCapital: false,
          deliveryZone: 'extended'
        }
      ],
      localPartners: []
    },
    {
      id: 'marrakech-safi',
      name: 'Marrakech-Safi',
      nameAr: 'مراكش - آسفي',
      nameFr: 'Marrakech-Safi',
      deliveryFeeMultiplier: 1.2,
      isRemoteArea: false,
      cities: [
        {
          id: 'marrakech',
          name: 'Marrakech',
          nameAr: 'مراكش',
          nameFr: 'Marrakech',
          regionId: 'marrakech-safi',
          coordinates: { lat: 31.6295, lng: -7.9811 },
          isCapital: true,
          deliveryZone: 'standard'
        },
        {
          id: 'safi',
          name: 'Safi',
          nameAr: 'آسفي',
          nameFr: 'Safi',
          regionId: 'marrakech-safi',
          coordinates: { lat: 32.2994, lng: -9.2372 },
          isCapital: false,
          deliveryZone: 'extended'
        }
      ],
      localPartners: []
    },
    {
      id: 'fes-meknes',
      name: 'Fès-Meknès',
      nameAr: 'فاس - مكناس',
      nameFr: 'Fès-Meknès',
      deliveryFeeMultiplier: 1.3,
      isRemoteArea: false,
      cities: [
        {
          id: 'fes',
          name: 'Fès',
          nameAr: 'فاس',
          nameFr: 'Fès',
          regionId: 'fes-meknes',
          coordinates: { lat: 34.0181, lng: -5.0078 },
          isCapital: true,
          deliveryZone: 'standard'
        },
        {
          id: 'meknes',
          name: 'Meknès',
          nameAr: 'مكناس',
          nameFr: 'Meknès',
          regionId: 'fes-meknes',
          coordinates: { lat: 33.8935, lng: -5.5473 },
          isCapital: false,
          deliveryZone: 'extended'
        }
      ],
      localPartners: []
    },
    {
      id: 'tanger-tetouan',
      name: 'Tanger-Tétouan-Al Hoceïma',
      nameAr: 'طنجة - تطوان - الحسيمة',
      nameFr: 'Tanger-Tétouan-Al Hoceïma',
      deliveryFeeMultiplier: 1.4,
      isRemoteArea: false,
      cities: [
        {
          id: 'tanger',
          name: 'Tanger',
          nameAr: 'طنجة',
          nameFr: 'Tanger',
          regionId: 'tanger-tetouan',
          coordinates: { lat: 35.7595, lng: -5.8340 },
          isCapital: true,
          deliveryZone: 'standard'
        },
        {
          id: 'tetouan',
          name: 'Tétouan',
          nameAr: 'تطوان',
          nameFr: 'Tétouan',
          regionId: 'tanger-tetouan',
          coordinates: { lat: 35.5889, lng: -5.3626 },
          isCapital: false,
          deliveryZone: 'extended'
        }
      ],
      localPartners: []
    },
    {
      id: 'dakhla-oued-eddahab',
      name: 'Dakhla-Oued Ed-Dahab',
      nameAr: 'الداخلة - وادي الذهب',
      nameFr: 'Dakhla-Oued Ed-Dahab',
      deliveryFeeMultiplier: 2.0,
      isRemoteArea: true,
      cities: [
        {
          id: 'dakhla',
          name: 'Dakhla',
          nameAr: 'الداخلة',
          nameFr: 'Dakhla',
          regionId: 'dakhla-oued-eddahab',
          coordinates: { lat: 23.6848, lng: -15.9580 },
          isCapital: true,
          deliveryZone: 'remote'
        }
      ],
      localPartners: []
    }
  ];

  private paymentMethods = {
    local: [
      { id: 'cmi', name: 'CMI (Centre Monétique Interbancaire)', type: 'card', fees: 2.5 },
      { id: 'wafacash', name: 'Wafa Cash', type: 'mobile', fees: 1.5 },
      { id: 'orange-money', name: 'Orange Money', type: 'mobile', fees: 1.8 },
      { id: 'cashplus', name: 'Cash Plus', type: 'cash', fees: 0 },
      { id: 'bank-transfer', name: 'Virement Bancaire', type: 'transfer', fees: 5.0 }
    ],
    international: [
      { id: 'visa', name: 'Visa', type: 'card', fees: 3.0 },
      { id: 'mastercard', name: 'Mastercard', type: 'card', fees: 3.0 },
      { id: 'paypal', name: 'PayPal', type: 'digital', fees: 4.5 }
    ]
  };

  getRegions(): MoroccanRegion[] {
    return this.regions;
  }

  getRegionById(id: string): MoroccanRegion | null {
    return this.regions.find(region => region.id === id) || null;
  }

  getCitiesByRegion(regionId: string): MoroccanCity[] {
    const region = this.getRegionById(regionId);
    return region?.cities || [];
  }

  getCityById(cityId: string): MoroccanCity | null {
    for (const region of this.regions) {
      const city = region.cities.find(city => city.id === cityId);
      if (city) return city;
    }
    return null;
  }

  calculateRegionalPricing(basePrice: number, regionId: string, cityId: string): MoroccanPricing {
    const region = this.getRegionById(regionId);
    const city = this.getCityById(cityId);
    
    if (!region || !city) {
      throw new Error('Invalid region or city');
    }

    const regionalMultiplier = region.deliveryFeeMultiplier;
    const deliveryFees = this.getDeliveryFees(city.deliveryZone);

    return {
      baseRate: basePrice * regionalMultiplier,
      currency: 'MAD',
      regionalMultiplier,
      deliveryFees,
      taxes: {
        vat: 0.20, // 20% VAT
        localTax: region.isRemoteArea ? 0.05 : 0.02
      }
    };
  }

  private getDeliveryFees(zone: 'standard' | 'extended' | 'remote') {
    const fees = {
      standard: { standard: 0, extended: 50, remote: 200 },
      extended: { standard: 30, extended: 0, remote: 150 },
      remote: { standard: 100, extended: 80, remote: 0 }
    };
    return fees[zone];
  }

  getPaymentMethods(isInternational: boolean = false) {
    return isInternational 
      ? [...this.paymentMethods.local, ...this.paymentMethods.international]
      : this.paymentMethods.local;
  }

  calculateTotalPrice(
    basePrice: number,
    regionId: string,
    cityId: string,
    days: number,
    deliveryType: 'pickup' | 'delivery' = 'pickup'
  ) {
    const pricing = this.calculateRegionalPricing(basePrice, regionId, cityId);
    const city = this.getCityById(cityId);
    
    if (!city) throw new Error('City not found');

    const subtotal = pricing.baseRate * days;
    const deliveryFee = deliveryType === 'delivery' ? pricing.deliveryFees[city.deliveryZone] : 0;
    const vatAmount = (subtotal + deliveryFee) * pricing.taxes.vat;
    const localTaxAmount = (subtotal + deliveryFee) * pricing.taxes.localTax;
    
    return {
      subtotal,
      deliveryFee,
      vatAmount,
      localTaxAmount,
      total: subtotal + deliveryFee + vatAmount + localTaxAmount,
      breakdown: {
        basePrice: pricing.baseRate,
        days,
        region: this.getRegionById(regionId)?.name,
        city: city.name,
        deliveryZone: city.deliveryZone
      }
    };
  }

  getLocalizedContent(language: 'ar' | 'fr' | 'en' = 'en') {
    return {
      regions: this.regions.map(region => ({
        id: region.id,
        name: language === 'ar' ? region.nameAr : language === 'fr' ? region.nameFr : region.name,
        cities: region.cities.map(city => ({
          id: city.id,
          name: language === 'ar' ? city.nameAr : language === 'fr' ? city.nameFr : city.name
        }))
      }))
    };
  }

  searchCitiesByName(query: string, language: 'ar' | 'fr' | 'en' = 'en'): MoroccanCity[] {
    const results: MoroccanCity[] = [];
    const lowerQuery = query.toLowerCase();

    for (const region of this.regions) {
      for (const city of region.cities) {
        const nameToSearch = language === 'ar' ? city.nameAr : 
                           language === 'fr' ? city.nameFr : city.name;
        
        if (nameToSearch.toLowerCase().includes(lowerQuery)) {
          results.push(city);
        }
      }
    }

    return results;
  }
}

export const moroccoRegionalService = new MoroccoRegionalService();
export default moroccoRegionalService;