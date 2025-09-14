/**
 * Car Database Model and Mock Storage
 * Provides comprehensive car management functionality
 */

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Convertible' | 'Truck' | 'Electric' | 'Hybrid' | 'Luxury' | 'Sports' | 'Supercar' | 'Compact' | 'Van' | 'Pickup';
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'Plugin Hybrid';
  transmission: 'Manual' | 'Automatic' | 'CVT';
  seats: number;
  doors: number;
  luggage: number;
  dailyRate: number;
  location_lat?: number;
  location_lng?: number;
  image?: string;
  images?: string[];
  features: string[];
  isAvailable: boolean;
  averageRating: number;
  totalReviews: number;
  mileage: number;
  color: string;
  plateNumber: string;
  vin: string;
  insuranceExpiryDate: string;
  nextMaintenanceDate: string;
  description: string;
  specs: CarSpecs;
  availability: AvailabilityPeriod[];
  createdAt: string;
  updatedAt: string;
}

export interface CarSpecs {
  engine: string;
  horsepower: number;
  torque: string;
  fuelCapacity: number;
  fuelEfficiency: string;
  topSpeed: number;
  acceleration: string; // 0-100 km/h
  dimensions: {
    length: number;
    width: number;
    height: number;
    wheelbase: number;
  };
  weight: number;
  driveTrain: 'FWD' | 'RWD' | 'AWD' | '4WD';
}

export interface AvailabilityPeriod {
  startDate: string;
  endDate: string;
  isBooked: boolean;
  bookingId?: string;
}

export interface CarFilter {
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  fuelType?: string;
  seats?: number;
  transmission?: string;
  brand?: string;
  year?: number;
  minRating?: number;
  features?: string[];
  isAvailable?: boolean;
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

// In-memory database for demo purposes
class CarDatabase {
  private cars: Map<string, Car> = new Map();
  private initialized = false;

  constructor() {
    // Initialize without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultCars();
    this.initialized = true;
  }

  private async initializeDefaultCars() {
    const defaultCars: Car[] = [
      {
        id: 'car-1',
        brand: 'BMW',
        model: '3 Series',
        year: 2023,
        type: 'Sedan',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 89,
        location_lat: 40.7128,
        location_lng: -74.0060,
        image: '/images/BMW 3 Series.jpg',
        images: [
          '/images/BMW 3 Series.jpg',
          '/images/BMW 3 Series-interior.jpg',
          '/images/BMW 3 Series-side.jpg'
        ],
        features: ['GPS Navigation', 'Bluetooth', 'Air Conditioning', 'Premium Audio', 'Leather Seats'],
        isAvailable: true,
        averageRating: 4.5,
        totalReviews: 125,
        mileage: 15000,
        color: 'Alpine White',
        plateNumber: 'BMW-001',
        vin: '1BMW3456789012345',
        insuranceExpiryDate: '2024-12-31',
        nextMaintenanceDate: '2024-03-15',
        description: 'The BMW 3 Series combines sporty performance with luxury comfort. Perfect for business trips or leisure drives.',
        specs: {
          engine: '2.0L TwinPower Turbo',
          horsepower: 255,
          torque: '295 lb-ft',
          fuelCapacity: 59,
          fuelEfficiency: '26/36 mpg',
          topSpeed: 250,
          acceleration: '5.6 seconds',
          dimensions: {
            length: 4709,
            width: 1827,
            height: 1442,
            wheelbase: 2851
          },
          weight: 1570,
          driveTrain: 'RWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-2',
        brand: 'Mercedes',
        model: 'C-Class',
        year: 2023,
        type: 'Sedan',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 95,
        location_lat: 40.7589,
        location_lng: -73.9851,
        image: '/images/Mercedes C-Class.webp',
        images: [
          '/images/Mercedes C-Class.webp',
          '/images/Mercedes C-Class-interior.jpg',
          '/images/Mercedes C-Class-rear.jpg'
        ],
        features: ['Leather Interior', 'Sunroof', 'Advanced Safety', 'Premium Sound', 'Heated Seats'],
        isAvailable: true,
        averageRating: 4.7,
        totalReviews: 178,
        mileage: 12000,
        color: 'Obsidian Black',
        plateNumber: 'MBZ-002',
        vin: '1MERC456789012345',
        insuranceExpiryDate: '2024-11-30',
        nextMaintenanceDate: '2024-04-10',
        description: 'Mercedes-Benz C-Class delivers sophisticated luxury with cutting-edge technology and unparalleled comfort.',
        specs: {
          engine: '2.0L Turbo 4-Cylinder',
          horsepower: 255,
          torque: '295 lb-ft',
          fuelCapacity: 66,
          fuelEfficiency: '24/35 mpg',
          topSpeed: 250,
          acceleration: '5.9 seconds',
          dimensions: {
            length: 4751,
            width: 1820,
            height: 1437,
            wheelbase: 2865
          },
          weight: 1635,
          driveTrain: 'RWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-3',
        brand: 'Tesla',
        model: 'Model 3',
        year: 2023,
        type: 'Electric',
        fuelType: 'Electric',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 110,
        location_lat: 37.7749,
        location_lng: -122.4194,
        image: '/images/Tesla Model 3.jpg',
        images: [
          '/images/Tesla Model 3.jpg',
          '/images/Tesla Model 3-interior.jpg',
          '/images/Tesla Model 3-charging.jpg'
        ],
        features: ['Autopilot', 'Supercharging', 'Premium Connectivity', 'Glass Roof', 'Over-the-Air Updates'],
        isAvailable: true,
        averageRating: 4.8,
        totalReviews: 289,
        mileage: 8000,
        color: 'Pearl White',
        plateNumber: 'TSL-003',
        vin: '1TSLA456789012345',
        insuranceExpiryDate: '2025-01-15',
        nextMaintenanceDate: '2024-06-20',
        description: 'Tesla Model 3 represents the future of driving with electric performance, autonomous features, and zero emissions.',
        specs: {
          engine: 'Dual Motor All-Wheel Drive',
          horsepower: 346,
          torque: '389 lb-ft',
          fuelCapacity: 75, // kWh battery
          fuelEfficiency: '134 MPGe',
          topSpeed: 162,
          acceleration: '4.2 seconds',
          dimensions: {
            length: 4694,
            width: 1849,
            height: 1443,
            wheelbase: 2875
          },
          weight: 1847,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-4',
        brand: 'Range Rover',
        model: 'Sport',
        year: 2023,
        type: 'SUV',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 7,
        doors: 5,
        luggage: 4,
        dailyRate: 150,
        location_lat: 34.0522,
        location_lng: -118.2437,
        image: '/images/Range Rover Sport.webp',
        images: [
          '/images/Range Rover Sport.webp',
          '/images/Range Rover Sport-interior.jpg',
          '/images/Range Rover Sport-offroad.jpg'
        ],
        features: ['All-Terrain', 'Luxury Interior', 'Tow Package', 'Premium Audio', 'Adaptive Cruise Control'],
        isAvailable: true,
        averageRating: 4.6,
        totalReviews: 187,
        mileage: 20000,
        color: 'Santorini Black',
        plateNumber: 'RR-004',
        vin: '1RANG456789012345',
        insuranceExpiryDate: '2024-10-20',
        nextMaintenanceDate: '2024-05-15',
        description: 'Range Rover Sport combines luxury with capability, perfect for both city driving and off-road adventures.',
        specs: {
          engine: '3.0L Supercharged V6',
          horsepower: 395,
          torque: '406 lb-ft',
          fuelCapacity: 105,
          fuelEfficiency: '18/25 mpg',
          topSpeed: 225,
          acceleration: '5.9 seconds',
          dimensions: {
            length: 4879,
            width: 2073,
            height: 1803,
            wheelbase: 2923
          },
          weight: 2244,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-5',
        brand: 'Porsche',
        model: 'Cayenne',
        year: 2023,
        type: 'SUV',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 5,
        luggage: 3,
        dailyRate: 180,
        location_lat: 25.7617,
        location_lng: -80.1918,
        image: '/images/Porsche Cayenne.webp',
        images: [
          '/images/Porsche Cayenne.webp',
          '/images/Porsche Cayenne-interior.jpg',
          '/images/Porsche Cayenne-sport.jpg'
        ],
        features: ['Sport Package', 'Panoramic Roof', 'Premium Audio', 'Sport Exhaust', 'PDCC'],
        isAvailable: true,
        averageRating: 4.9,
        totalReviews: 237,
        mileage: 10000,
        color: 'Carmine Red',
        plateNumber: 'POR-005',
        vin: '1PORS456789012345',
        insuranceExpiryDate: '2025-02-28',
        nextMaintenanceDate: '2024-07-30',
        description: 'Porsche Cayenne delivers sports car performance in an SUV package with exceptional handling and luxury.',
        specs: {
          engine: '3.0L Twin-Turbo V6',
          horsepower: 434,
          torque: '405 lb-ft',
          fuelCapacity: 90,
          fuelEfficiency: '19/23 mpg',
          topSpeed: 265,
          acceleration: '4.9 seconds',
          dimensions: {
            length: 4918,
            width: 1983,
            height: 1696,
            wheelbase: 2895
          },
          weight: 2020,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-6',
        brand: 'Tesla',
        model: 'Model S Plaid',
        year: 2024,
        type: 'Electric',
        fuelType: 'Electric',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 3,
        dailyRate: 200,
        location_lat: 37.7749,
        location_lng: -122.4194,
        image: '/images/Tesla Model S Plaid.webp',
        images: [
          '/images/Tesla Model S Plaid.webp',
          '/images/Tesla Model S Plaid-interior.jpg',
          '/images/Tesla Model S Plaid-charging.jpg'
        ],
        features: ['Ludicrous Mode', 'Autopilot', 'Supercharging', 'Premium Connectivity', 'Glass Roof', 'Over-the-Air Updates'],
        isAvailable: true,
        averageRating: 4.9,
        totalReviews: 156,
        mileage: 5000,
        color: 'Deep Blue Metallic',
        plateNumber: 'TSL-006',
        vin: '1TSLA678901234567',
        insuranceExpiryDate: '2025-03-15',
        nextMaintenanceDate: '2024-08-20',
        description: 'Tesla Model S Plaid is the fastest production car ever made, with incredible acceleration and cutting-edge technology.',
        specs: {
          engine: 'Tri-Motor All-Wheel Drive',
          horsepower: 1020,
          torque: '1050 lb-ft',
          fuelCapacity: 100, // kWh battery
          fuelEfficiency: '120 MPGe',
          topSpeed: 322,
          acceleration: '1.99 seconds',
          dimensions: {
            length: 4979,
            width: 1964,
            height: 1445,
            wheelbase: 2960
          },
          weight: 2241,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-7',
        brand: 'Tesla',
        model: 'Model X Plaid',
        year: 2024,
        type: 'Electric',
        fuelType: 'Electric',
        transmission: 'Automatic',
        seats: 7,
        doors: 5,
        luggage: 4,
        dailyRate: 220,
        location_lat: 37.7749,
        location_lng: -122.4194,
        image: '/images/Tesla Model X Plaid.jpg',
        images: [
          '/images/Tesla Model X Plaid.jpg',
          '/images/Tesla Model X Plaid-interior.jpg',
          '/images/Tesla Model X Plaid-falcon-doors.jpg'
        ],
        features: ['Falcon Wing Doors', 'Ludicrous Mode', 'Autopilot', 'Supercharging', 'Premium Connectivity', 'Glass Roof'],
        isAvailable: true,
        averageRating: 4.8,
        totalReviews: 134,
        mileage: 3000,
        color: 'Pearl White',
        plateNumber: 'TSL-007',
        vin: '1TSLA789012345678',
        insuranceExpiryDate: '2025-04-20',
        nextMaintenanceDate: '2024-09-15',
        description: 'Tesla Model X Plaid combines SUV practicality with supercar performance and innovative falcon wing doors.',
        specs: {
          engine: 'Tri-Motor All-Wheel Drive',
          horsepower: 1020,
          torque: '1050 lb-ft',
          fuelCapacity: 100, // kWh battery
          fuelEfficiency: '111 MPGe',
          topSpeed: 262,
          acceleration: '2.5 seconds',
          dimensions: {
            length: 5037,
            width: 2070,
            height: 1684,
            wheelbase: 2965
          },
          weight: 2459,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-8',
        brand: 'BMW',
        model: 'i8 Roadster',
        year: 2023,
        type: 'Sports',
        fuelType: 'Hybrid',
        transmission: 'Automatic',
        seats: 2,
        doors: 2,
        luggage: 1,
        dailyRate: 250,
        location_lat: 40.7128,
        location_lng: -74.0060,
        image: '/images/BMW i8 Roadster.jpg',
        images: [
          '/images/BMW i8 Roadster.jpg',
          '/images/BMW i8 Roadster-interior.jpg',
          '/images/BMW i8 Roadster-top-down.jpg'
        ],
        features: ['Convertible Top', 'Hybrid Powertrain', 'Carbon Fiber Body', 'Premium Audio', 'Sport Mode'],
        isAvailable: true,
        averageRating: 4.7,
        totalReviews: 89,
        mileage: 8000,
        color: 'Sophisto Grey',
        plateNumber: 'BMW-008',
        vin: '1BMW890123456789',
        insuranceExpiryDate: '2024-12-31',
        nextMaintenanceDate: '2024-06-10',
        description: 'BMW i8 Roadster is a futuristic hybrid sports car with stunning design and impressive performance.',
        specs: {
          engine: '1.5L Turbo + Electric Motor',
          horsepower: 369,
          torque: '420 lb-ft',
          fuelCapacity: 42,
          fuelEfficiency: '69 MPGe',
          topSpeed: 250,
          acceleration: '4.4 seconds',
          dimensions: {
            length: 4689,
            width: 1942,
            height: 1282,
            wheelbase: 2800
          },
          weight: 1595,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-9',
        brand: 'Mercedes',
        model: 'EQS 580',
        year: 2024,
        type: 'Electric',
        fuelType: 'Electric',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 3,
        dailyRate: 180,
        location_lat: 40.7589,
        location_lng: -73.9851,
        image: '/images/Mercedes EQS 580.avif',
        images: [
          '/images/Mercedes EQS 580.avif',
          '/images/Mercedes EQS 580-interior.jpg',
          '/images/Mercedes EQS 580-charging.jpg'
        ],
        features: ['Hyperscreen', 'MBUX', 'Air Suspension', 'Premium Sound', 'Ambient Lighting'],
        isAvailable: true,
        averageRating: 4.8,
        totalReviews: 167,
        mileage: 4000,
        color: 'Obsidian Black',
        plateNumber: 'MBZ-009',
        vin: '1MERC901234567890',
        insuranceExpiryDate: '2025-05-15',
        nextMaintenanceDate: '2024-10-20',
        description: 'Mercedes EQS 580 is the flagship electric luxury sedan with the world\'s largest hyperscreen and exceptional range.',
        specs: {
          engine: 'Dual Motor All-Wheel Drive',
          horsepower: 516,
          torque: '631 lb-ft',
          fuelCapacity: 107.8, // kWh battery
          fuelEfficiency: '97 MPGe',
          topSpeed: 210,
          acceleration: '4.1 seconds',
          dimensions: {
            length: 5265,
            width: 1926,
            height: 1512,
            wheelbase: 3210
          },
          weight: 2580,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-10',
        brand: 'Porsche',
        model: '911 Turbo S',
        year: 2024,
        type: 'Sports',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 4,
        doors: 2,
        luggage: 2,
        dailyRate: 300,
        location_lat: 25.7617,
        location_lng: -80.1918,
        image: '/images/Porsche 911 Turbo S.webp',
        images: [
          '/images/Porsche 911 Turbo S.webp',
          '/images/Porsche 911 Turbo S-interior.jpg',
          '/images/Porsche 911 Turbo S-rear.jpg'
        ],
        features: ['Sport Chrono Package', 'PASM', 'PCCB', 'Premium Audio', 'Sport Exhaust'],
        isAvailable: true,
        averageRating: 4.9,
        totalReviews: 203,
        mileage: 2000,
        color: 'GT Silver Metallic',
        plateNumber: 'POR-010',
        vin: '1PORS012345678901',
        insuranceExpiryDate: '2025-06-30',
        nextMaintenanceDate: '2024-11-25',
        description: 'Porsche 911 Turbo S is the ultimate sports car with incredible performance and precision engineering.',
        specs: {
          engine: '3.8L Twin-Turbo Flat-6',
          horsepower: 640,
          torque: '590 lb-ft',
          fuelCapacity: 64,
          fuelEfficiency: '18/25 mpg',
          topSpeed: 330,
          acceleration: '2.6 seconds',
          dimensions: {
            length: 4535,
            width: 1900,
            height: 1303,
            wheelbase: 2450
          },
          weight: 1638,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-11',
        brand: 'Ferrari',
        model: 'Enzo',
        year: 2003,
        type: 'Supercar',
        fuelType: 'Petrol',
        transmission: 'Manual',
        seats: 2,
        doors: 2,
        luggage: 1,
        dailyRate: 500,
        location_lat: 25.7617,
        location_lng: -80.1918,
        image: '/images/Ferrari Enzo.jpg',
        images: [
          '/images/Ferrari Enzo.jpg',
          '/images/Ferrari Enzo-interior.jpg',
          '/images/Ferrari Enzo-engine.jpg'
        ],
        features: ['Carbon Fiber Body', 'F1 Technology', 'Racing Seats', 'Limited Edition', 'Collector\'s Item'],
        isAvailable: true,
        averageRating: 5.0,
        totalReviews: 45,
        mileage: 15000,
        color: 'Rosso Corsa',
        plateNumber: 'FER-011',
        vin: '1FERR123456789012',
        insuranceExpiryDate: '2025-01-31',
        nextMaintenanceDate: '2024-12-15',
        description: 'Ferrari Enzo is a legendary supercar with F1 technology and limited production. A true collector\'s dream.',
        specs: {
          engine: '6.0L V12',
          horsepower: 651,
          torque: '485 lb-ft',
          fuelCapacity: 110,
          fuelEfficiency: '8/12 mpg',
          topSpeed: 355,
          acceleration: '3.1 seconds',
          dimensions: {
            length: 4702,
            width: 2035,
            height: 1147,
            wheelbase: 2650
          },
          weight: 1365,
          driveTrain: 'RWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-12',
        brand: 'BMW',
        model: 'M2',
        year: 2024,
        type: 'Sports',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 4,
        doors: 2,
        luggage: 2,
        dailyRate: 140,
        location_lat: 40.7128,
        location_lng: -74.0060,
        image: '/images/BMW-M2-2023.png',
        images: [
          '/images/BMW-M2-2023.png',
          '/images/BMW M2.webp',
          '/images/BMW M2-interior.jpg'
        ],
        features: ['M Performance', 'Sport Suspension', 'M Brakes', 'Premium Audio', 'Sport Seats'],
        isAvailable: true,
        averageRating: 4.6,
        totalReviews: 178,
        mileage: 12000,
        color: 'Alpine White',
        plateNumber: 'BMW-012',
        vin: '1BMW234567890123',
        insuranceExpiryDate: '2024-11-30',
        nextMaintenanceDate: '2024-05-20',
        description: 'BMW M2 is the ultimate compact sports car with M performance and precision handling.',
        specs: {
          engine: '3.0L Twin-Turbo Inline-6',
          horsepower: 453,
          torque: '406 lb-ft',
          fuelCapacity: 52,
          fuelEfficiency: '19/26 mpg',
          topSpeed: 250,
          acceleration: '4.1 seconds',
          dimensions: {
            length: 4580,
            width: 1887,
            height: 1403,
            wheelbase: 2747
          },
          weight: 1725,
          driveTrain: 'RWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-13',
        brand: 'Audi',
        model: 'A4',
        year: 2023,
        type: 'Sedan',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 85,
        location_lat: 40.7128,
        location_lng: -74.0060,
        image: '/images/Audi A4.jpg',
        images: [
          '/images/Audi A4.jpg',
          '/images/Audi A4-interior.jpg',
          '/images/Audi A4-side.jpg'
        ],
        features: ['Quattro AWD', 'Virtual Cockpit', 'Premium Audio', 'Leather Seats', 'Advanced Safety'],
        isAvailable: true,
        averageRating: 4.4,
        totalReviews: 145,
        mileage: 18000,
        color: 'Glacier White',
        plateNumber: 'AUD-013',
        vin: '1AUDI345678901234',
        insuranceExpiryDate: '2024-10-15',
        nextMaintenanceDate: '2024-04-25',
        description: 'Audi A4 offers sophisticated luxury with Quattro all-wheel drive and cutting-edge technology.',
        specs: {
          engine: '2.0L Turbo 4-Cylinder',
          horsepower: 201,
          torque: '236 lb-ft',
          fuelCapacity: 58,
          fuelEfficiency: '25/34 mpg',
          topSpeed: 209,
          acceleration: '6.3 seconds',
          dimensions: {
            length: 4762,
            width: 1847,
            height: 1431,
            wheelbase: 2819
          },
          weight: 1610,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-14',
        brand: 'Ford',
        model: 'Raptor',
        year: 2024,
        type: 'Pickup',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 4,
        luggage: 3,
        dailyRate: 120,
        location_lat: 34.0522,
        location_lng: -118.2437,
        image: '/images/Ford Raptor.jpg',
        images: [
          '/images/Ford Raptor.jpg',
          '/images/Ford Raptor-interior.jpg',
          '/images/Ford Raptor-offroad.jpg'
        ],
        features: ['Off-Road Package', 'Twin-Turbo V6', 'Fox Shocks', 'Towing Package', 'Premium Audio'],
        isAvailable: true,
        averageRating: 4.5,
        totalReviews: 98,
        mileage: 25000,
        color: 'Oxford White',
        plateNumber: 'FOR-014',
        vin: '1FORD456789012345',
        insuranceExpiryDate: '2024-09-30',
        nextMaintenanceDate: '2024-03-10',
        description: 'Ford Raptor is the ultimate off-road pickup truck with incredible performance and capability.',
        specs: {
          engine: '3.5L Twin-Turbo V6',
          horsepower: 450,
          torque: '510 lb-ft',
          fuelCapacity: 136,
          fuelEfficiency: '15/18 mpg',
          topSpeed: 180,
          acceleration: '5.6 seconds',
          dimensions: {
            length: 5910,
            width: 2191,
            height: 1992,
            wheelbase: 3708
          },
          weight: 2618,
          driveTrain: '4WD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-15',
        brand: 'Mini',
        model: 'Cooper',
        year: 2023,
        type: 'Compact',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 4,
        doors: 2,
        luggage: 1,
        dailyRate: 65,
        location_lat: 40.7128,
        location_lng: -74.0060,
        image: '/images/Mini Cooper.png',
        images: [
          '/images/Mini Cooper.png',
          '/images/Mini Cooper-interior.jpg',
          '/images/Mini Cooper-side.jpg'
        ],
        features: ['Go-Kart Handling', 'Premium Audio', 'LED Headlights', 'Sport Mode', 'Compact Design'],
        isAvailable: true,
        averageRating: 4.3,
        totalReviews: 167,
        mileage: 22000,
        color: 'Chili Red',
        plateNumber: 'MIN-015',
        vin: '1MINI567890123456',
        insuranceExpiryDate: '2024-08-20',
        nextMaintenanceDate: '2024-02-15',
        description: 'Mini Cooper offers iconic design with go-kart handling and premium features in a compact package.',
        specs: {
          engine: '2.0L Turbo 4-Cylinder',
          horsepower: 189,
          torque: '207 lb-ft',
          fuelCapacity: 44,
          fuelEfficiency: '28/36 mpg',
          topSpeed: 235,
          acceleration: '6.7 seconds',
          dimensions: {
            length: 3850,
            width: 1727,
            height: 1414,
            wheelbase: 2495
          },
          weight: 1240,
          driveTrain: 'FWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-16',
        brand: 'Hyundai',
        model: 'Staria',
        year: 2024,
        type: 'Van',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 8,
        doors: 5,
        luggage: 5,
        dailyRate: 90,
        location_lat: 34.0522,
        location_lng: -118.2437,
        image: '/images/Hyundai Staria.jpg',
        images: [
          '/images/Hyundai Staria.jpg',
          '/images/Hyundai Staria-interior.jpg',
          '/images/Hyundai Staria-rear.jpg'
        ],
        features: ['Spacious Interior', 'Sliding Doors', 'Premium Audio', 'Advanced Safety', 'Comfortable Seating'],
        isAvailable: true,
        averageRating: 4.2,
        totalReviews: 76,
        mileage: 15000,
        color: 'Shimmering Silver',
        plateNumber: 'HYU-016',
        vin: '1HYUN678901234567',
        insuranceExpiryDate: '2024-12-31',
        nextMaintenanceDate: '2024-06-30',
        description: 'Hyundai Staria is a modern van with spacious interior and premium features for family or business use.',
        specs: {
          engine: '3.5L V6',
          horsepower: 272,
          torque: '246 lb-ft',
          fuelCapacity: 80,
          fuelEfficiency: '19/26 mpg',
          topSpeed: 180,
          acceleration: '8.5 seconds',
          dimensions: {
            length: 5253,
            width: 1997,
            height: 1990,
            wheelbase: 3273
          },
          weight: 2070,
          driveTrain: 'FWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-17',
        brand: 'Jeep',
        model: 'Renegade',
        year: 2023,
        type: 'SUV',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 5,
        luggage: 2,
        dailyRate: 75,
        location_lat: 34.0522,
        location_lng: -118.2437,
        image: '/images/Jeep Renegade.png',
        images: [
          '/images/Jeep Renegade.png',
          '/images/Jeep Renegade-interior.jpg',
          '/images/Jeep Renegade-offroad.jpg'
        ],
        features: ['4x4 Capability', 'Off-Road Package', 'Premium Audio', 'Advanced Safety', 'Trail Rated'],
        isAvailable: true,
        averageRating: 4.1,
        totalReviews: 134,
        mileage: 28000,
        color: 'Sarge Green',
        plateNumber: 'JEE-017',
        vin: '1JEEP789012345678',
        insuranceExpiryDate: '2024-07-15',
        nextMaintenanceDate: '2024-01-20',
        description: 'Jeep Renegade offers authentic Jeep capability in a compact SUV package with modern technology.',
        specs: {
          engine: '1.3L Turbo 4-Cylinder',
          horsepower: 177,
          torque: '210 lb-ft',
          fuelCapacity: 50,
          fuelEfficiency: '24/30 mpg',
          topSpeed: 180,
          acceleration: '9.0 seconds',
          dimensions: {
            length: 4140,
            width: 1804,
            height: 1667,
            wheelbase: 2570
          },
          weight: 1420,
          driveTrain: '4WD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-18',
        brand: 'Toyota',
        model: 'RAV4',
        year: 2024,
        type: 'SUV',
        fuelType: 'Hybrid',
        transmission: 'Automatic',
        seats: 5,
        doors: 5,
        luggage: 3,
        dailyRate: 80,
        location_lat: 37.7749,
        location_lng: -122.4194,
        image: '/images/Toyota Rav 4.webp',
        images: [
          '/images/Toyota Rav 4.webp',
          '/images/Toyota Rav 4-interior.jpg',
          '/images/Toyota Rav 4-side.jpg'
        ],
        features: ['Hybrid Powertrain', 'AWD', 'Advanced Safety', 'Premium Audio', 'Fuel Efficient'],
        isAvailable: true,
        averageRating: 4.6,
        totalReviews: 234,
        mileage: 12000,
        color: 'Midnight Black',
        plateNumber: 'TOY-018',
        vin: '1TOYO890123456789',
        insuranceExpiryDate: '2025-02-28',
        nextMaintenanceDate: '2024-08-15',
        description: 'Toyota RAV4 Hybrid combines SUV versatility with hybrid efficiency and advanced safety features.',
        specs: {
          engine: '2.5L Hybrid',
          horsepower: 219,
          torque: '163 lb-ft',
          fuelCapacity: 55,
          fuelEfficiency: '41/38 mpg',
          topSpeed: 180,
          acceleration: '7.8 seconds',
          dimensions: {
            length: 4600,
            width: 1855,
            height: 1685,
            wheelbase: 2690
          },
          weight: 1685,
          driveTrain: 'AWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'car-19',
        brand: 'Volkswagen',
        model: 'Polo',
        year: 2023,
        type: 'Compact',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        doors: 5,
        luggage: 2,
        dailyRate: 55,
        location_lat: 40.7128,
        location_lng: -74.0060,
        image: '/images/VW Polo.webp',
        images: [
          '/images/VW Polo.webp',
          '/images/VW Polo-interior.jpg',
          '/images/VW Polo-side.jpg'
        ],
        features: ['Compact Design', 'Fuel Efficient', 'Advanced Safety', 'Premium Audio', 'Easy Parking'],
        isAvailable: true,
        averageRating: 4.0,
        totalReviews: 89,
        mileage: 30000,
        color: 'Pure White',
        plateNumber: 'VW-019',
        vin: '1VOLK901234567890',
        insuranceExpiryDate: '2024-06-30',
        nextMaintenanceDate: '2024-12-10',
        description: 'Volkswagen Polo is a compact and efficient car perfect for city driving with modern features.',
        specs: {
          engine: '1.0L Turbo 3-Cylinder',
          horsepower: 110,
          torque: '147 lb-ft',
          fuelCapacity: 45,
          fuelEfficiency: '35/42 mpg',
          topSpeed: 190,
          acceleration: '9.5 seconds',
          dimensions: {
            length: 4053,
            width: 1751,
            height: 1446,
            wheelbase: 2548
          },
          weight: 1180,
          driveTrain: 'FWD'
        },
        availability: [
          {
            startDate: '2025-08-25',
            endDate: '2025-12-31',
            isBooked: false
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];

    // Initialize cars in database
    defaultCars.forEach(car => {
      this.cars.set(car.id, car);
    });
  }

  async getAllCars(filters?: CarFilter): Promise<Car[]> {
    await this.ensureInitialized();
    let cars = Array.from(this.cars.values());

    if (filters) {
      cars = this.applyFilters(cars, filters);
    }

    return cars;
  }

  async getCarById(id: string): Promise<Car | null> {
    await this.ensureInitialized();
    return this.cars.get(id) || null;
  }

  async createCar(carData: Omit<Car, 'id' | 'createdAt' | 'updatedAt'>): Promise<Car> {
    await this.ensureInitialized();
    const id = `car-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const car: Car = {
      ...carData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.cars.set(id, car);
    return car;
  }

  async updateCar(id: string, updates: Partial<Car>): Promise<Car | null> {
    await this.ensureInitialized();
    const car = this.cars.get(id);
    if (!car) return null;

    const updatedCar = {
      ...car,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.cars.set(id, updatedCar);
    return updatedCar;
  }

  async deleteCar(id: string): Promise<boolean> {
    await this.ensureInitialized();
    return this.cars.delete(id);
  }

  async checkAvailability(carId: string, startDate: string, endDate: string): Promise<boolean> {
    await this.ensureInitialized();
    const car = this.cars.get(carId);
    if (!car || !car.isAvailable) return false;

    // Check if any existing booking conflicts with the requested dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (const period of car.availability) {
      if (period.isBooked) {
        const periodStart = new Date(period.startDate);
        const periodEnd = new Date(period.endDate);

        // Check for date overlap
        if (start <= periodEnd && end >= periodStart) {
          return false;
        }
      }
    }

    return true;
  }

  async bookCar(carId: string, startDate: string, endDate: string, bookingId: string): Promise<boolean> {
    await this.ensureInitialized();
    const car = this.cars.get(carId);
    if (!car) return false;

    const isAvailable = await this.checkAvailability(carId, startDate, endDate);
    if (!isAvailable) return false;

    // Add booking period
    car.availability.push({
      startDate,
      endDate,
      isBooked: true,
      bookingId
    });

    this.cars.set(carId, car);
    return true;
  }

  async getPopularCars(): Promise<Car[]> {
    await this.ensureInitialized();
    const cars = Array.from(this.cars.values());
    return cars
      .filter(car => car.isAvailable)
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 6);
  }

  async searchCars(query: string): Promise<Car[]> {
    await this.ensureInitialized();
    const cars = Array.from(this.cars.values());
    const searchTerm = query.toLowerCase();

    return cars.filter(car =>
      car.brand.toLowerCase().includes(searchTerm) ||
      car.model.toLowerCase().includes(searchTerm) ||
      car.type.toLowerCase().includes(searchTerm) ||
      car.features.some(feature => feature.toLowerCase().includes(searchTerm)) ||
      car.description.toLowerCase().includes(searchTerm)
    );
  }

  private applyFilters(cars: Car[], filters: CarFilter): Car[] {
    return cars.filter(car => {
      if (filters.type && car.type !== filters.type) return false;
      if (filters.minPrice && car.dailyRate < filters.minPrice) return false;
      if (filters.maxPrice && car.dailyRate > filters.maxPrice) return false;
      if (filters.fuelType && car.fuelType !== filters.fuelType) return false;
      if (filters.seats && car.seats < filters.seats) return false;
      if (filters.transmission && car.transmission !== filters.transmission) return false;
      if (filters.brand && car.brand !== filters.brand) return false;
      if (filters.year && car.year !== filters.year) return false;
      if (filters.minRating && car.averageRating < filters.minRating) return false;
      if (filters.isAvailable !== undefined && car.isAvailable !== filters.isAvailable) return false;
      
      if (filters.features && filters.features.length > 0) {
        const hasAllFeatures = filters.features.every(feature =>
          car.features.some(carFeature => 
            carFeature.toLowerCase().includes(feature.toLowerCase())
          )
        );
        if (!hasAllFeatures) return false;
      }

      if (filters.dateRange) {
        // Check availability for the date range
        // This is a simplified check - in production, you'd want more sophisticated logic
        return car.isAvailable;
      }

      return true;
    });
  }
}

// Export singleton instance
export const carDb = new CarDatabase();

// Export types for use in other files
export type { CarFilter };