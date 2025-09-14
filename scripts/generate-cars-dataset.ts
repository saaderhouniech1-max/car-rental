/**
 * Comprehensive Car Fleet Seeding Script
 * Adds a large variety of cars to the platform
 */

import { Car } from '../lib/car-db';

export const generateLargeCarsDataset = (): Omit<Car, 'id' | 'createdAt' | 'updatedAt'>[] => {
  const brands = [
    'BMW', 'Mercedes-Benz', 'Audi', 'Toyota', 'Honda', 'Ford', 'Volkswagen', 
    'Nissan', 'Hyundai', 'Kia', 'Mazda', 'Subaru', 'Lexus', 'Acura', 'Infiniti',
    'Jaguar', 'Land Rover', 'Porsche', 'Maserati', 'Ferrari', 'Lamborghini',
    'Bentley', 'Rolls-Royce', 'McLaren', 'Aston Martin', 'Tesla', 'Peugeot',
    'Citroën', 'Renault', 'Dacia', 'Seat', 'Skoda', 'Volvo', 'Mini', 'Smart',
    'Alfa Romeo', 'Fiat', 'Jeep', 'Ram', 'Chevrolet', 'Cadillac', 'Buick',
    'GMC', 'Chrysler', 'Dodge', 'Genesis', 'Mitsubishi', 'Suzuki'
  ];

  const modelsByBrand: Record<string, string[]> = {
    'BMW': ['3 Series', '5 Series', '7 Series', 'X1', 'X3', 'X5', 'X7', 'i3', 'i4', 'iX', 'Z4', '2 Series', '4 Series', '6 Series', '8 Series'],
    'Mercedes-Benz': ['C-Class', 'E-Class', 'S-Class', 'A-Class', 'GLA', 'GLC', 'GLE', 'GLS', 'EQC', 'EQS', 'SLK', 'SL', 'AMG GT', 'CLA', 'CLS'],
    'Audi': ['A3', 'A4', 'A6', 'A8', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron', 'TT', 'R8', 'A5', 'A7', 'RS3', 'RS4', 'RS6'],
    'Toyota': ['Camry', 'Corolla', 'RAV4', 'Highlander', 'Prius', 'Land Cruiser', 'Yaris', 'C-HR', 'Venza', 'Sienna', 'Tacoma', 'Tundra', 'Supra'],
    'Honda': ['Civic', 'Accord', 'CR-V', 'Pilot', 'Fit', 'HR-V', 'Passport', 'Ridgeline', 'Insight', 'Odyssey', 'Element'],
    'Ford': ['Focus', 'Fiesta', 'Mondeo', 'Kuga', 'Explorer', 'Mustang', 'F-150', 'Ranger', 'Bronco', 'Edge', 'Escape', 'Expedition'],
    'Volkswagen': ['Golf', 'Passat', 'Tiguan', 'Touareg', 'Polo', 'Jetta', 'Arteon', 'Atlas', 'ID.3', 'ID.4', 'T-Roc'],
    'Tesla': ['Model S', 'Model 3', 'Model X', 'Model Y', 'Cybertruck', 'Roadster'],
    'Porsche': ['911', 'Cayenne', 'Macan', 'Panamera', 'Taycan', 'Boxster', 'Cayman'],
    'Ferrari': ['488', 'F8', 'Roma', 'Portofino', 'SF90', '812', 'F12', 'LaFerrari'],
    'Lamborghini': ['Huracán', 'Aventador', 'Urus', 'Gallardo', 'Murciélago'],
    'Bentley': ['Continental', 'Flying Spur', 'Bentayga', 'Mulsanne'],
    'Rolls-Royce': ['Phantom', 'Ghost', 'Wraith', 'Dawn', 'Cullinan'],
    'Jaguar': ['XE', 'XF', 'XJ', 'F-Pace', 'E-Pace', 'I-Pace', 'F-Type'],
    'Land Rover': ['Range Rover', 'Discovery', 'Defender', 'Evoque', 'Velar', 'Sport'],
    'Lexus': ['ES', 'IS', 'LS', 'GS', 'RX', 'NX', 'GX', 'LX', 'LC', 'UX'],
    'Nissan': ['Altima', 'Sentra', 'Rogue', 'Murano', 'Pathfinder', 'Leaf', 'GT-R', '370Z', 'Titan', 'Frontier'],
    'Hyundai': ['Elantra', 'Sonata', 'Tucson', 'Santa Fe', 'Palisade', 'Kona', 'Veloster', 'Genesis', 'Ioniq'],
    'Kia': ['Forte', 'Optima', 'Sportage', 'Sorento', 'Telluride', 'Soul', 'Stinger', 'Niro', 'EV6'],
    'Mazda': ['Mazda3', 'Mazda6', 'CX-3', 'CX-5', 'CX-9', 'MX-5 Miata', 'CX-30'],
    'Volvo': ['S60', 'S90', 'XC40', 'XC60', 'XC90', 'V60', 'V90', 'C40'],
    'Mini': ['Cooper', 'Countryman', 'Clubman', 'Convertible', 'Paceman'],
    'Jeep': ['Wrangler', 'Grand Cherokee', 'Cherokee', 'Compass', 'Renegade', 'Gladiator'],
    'Chevrolet': ['Cruze', 'Malibu', 'Equinox', 'Traverse', 'Tahoe', 'Suburban', 'Camaro', 'Corvette', 'Silverado'],
    'Cadillac': ['ATS', 'CTS', 'XTS', 'XT4', 'XT5', 'XT6', 'Escalade'],
    'Subaru': ['Impreza', 'Legacy', 'Outback', 'Forester', 'Ascent', 'WRX', 'BRZ'],
    'Mitsubishi': ['Mirage', 'Lancer', 'Outlander', 'Eclipse Cross', 'Pajero'],
    'Peugeot': ['208', '308', '508', '2008', '3008', '5008'],
    'Citroën': ['C3', 'C4', 'C5', 'Berlingo', 'Picasso'],
    'Renault': ['Clio', 'Megane', 'Scenic', 'Kadjar', 'Koleos', 'Captur'],
    'Fiat': ['500', 'Panda', 'Punto', 'Tipo', '500X'],
    'Alfa Romeo': ['Giulia', 'Stelvio', '4C', 'Tonale'],
    'Smart': ['ForTwo', 'ForFour', 'EQfortwo']
  };

  const carTypes: Car['type'][] = [
    'Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Truck', 
    'Electric', 'Hybrid', 'Luxury', 'Sports', 'Supercar', 'Compact', 'Van', 'Pickup'
  ];

  const fuelTypes: Car['fuelType'][] = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plugin Hybrid'];
  const transmissions: Car['transmission'][] = ['Manual', 'Automatic', 'CVT'];
  const colors = [
    'White', 'Black', 'Silver', 'Gray', 'Blue', 'Red', 'Green', 'Yellow', 'Orange', 
    'Purple', 'Brown', 'Gold', 'Bronze', 'Pearl White', 'Metallic Black', 'Navy Blue',
    'Forest Green', 'Crimson Red', 'Electric Blue', 'Sunset Orange'
  ];

  const cities = [
    'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 
    'Oujda', 'Tétouan', 'Safi', 'Mohammedia', 'El Jadida', 'Kénitra', 'Laâyoune'
  ];

  const features = [
    'GPS Navigation', 'Bluetooth', 'Air Conditioning', 'Heated Seats', 'Sunroof', 
    'Leather Seats', 'Backup Camera', 'Cruise Control', 'Keyless Entry', 'USB Ports',
    'Wireless Charging', 'Premium Audio', 'Parking Sensors', 'Lane Assist', 'Autopilot',
    'Heads-up Display', 'Ambient Lighting', 'Memory Seats', 'Ventilated Seats', 'Massaging Seats',
    'Panoramic Roof', 'Adaptive Cruise Control', 'Blind Spot Monitoring', 'Cross Traffic Alert',
    'Emergency Braking', '360 Camera', 'Night Vision', 'Air Suspension', 'Sport Mode',
    'Eco Mode', 'All-Wheel Drive', 'Traction Control', 'Stability Control', 'Hill Assist'
  ];

  const generateRandomSpecs = (type: Car['type'], brand: string) => {
    const isLuxury = ['Luxury', 'Supercar', 'Sports'].includes(type) || 
                    ['Ferrari', 'Lamborghini', 'Bentley', 'Rolls-Royce', 'McLaren', 'Aston Martin'].includes(brand);
    const isElectric = type === 'Electric' || brand === 'Tesla';
    const isSUV = type === 'SUV';
    
    return {
      engine: isElectric ? 'Electric Motor' : 
              isLuxury ? `${(Math.random() * 3 + 3).toFixed(1)}L V${Math.floor(Math.random() * 4 + 6)}` :
              `${(Math.random() * 2 + 1.2).toFixed(1)}L ${Math.random() > 0.5 ? 'Turbo ' : ''}${Math.random() > 0.5 ? 'V4' : 'V6'}`,
      horsepower: isElectric ? Math.floor(Math.random() * 300 + 200) :
                  isLuxury ? Math.floor(Math.random() * 400 + 300) :
                  Math.floor(Math.random() * 200 + 120),
      torque: `${Math.floor(Math.random() * 400 + 200)} lb-ft`,
      fuelCapacity: isElectric ? 0 : Math.floor(Math.random() * 30 + 40),
      fuelEfficiency: isElectric ? `${Math.floor(Math.random() * 200 + 250)} miles range` :
                     `${Math.floor(Math.random() * 15 + 25)}/${Math.floor(Math.random() * 10 + 30)} mpg`,
      topSpeed: isLuxury ? Math.floor(Math.random() * 100 + 250) : Math.floor(Math.random() * 80 + 180),
      acceleration: `${(Math.random() * 5 + 4).toFixed(1)} seconds`,
      dimensions: {
        length: isSUV ? Math.floor(Math.random() * 500 + 4500) : Math.floor(Math.random() * 400 + 4200),
        width: Math.floor(Math.random() * 200 + 1800),
        height: isSUV ? Math.floor(Math.random() * 300 + 1650) : Math.floor(Math.random() * 200 + 1400),
        wheelbase: Math.floor(Math.random() * 400 + 2600)
      },
      weight: isSUV ? Math.floor(Math.random() * 800 + 1800) : Math.floor(Math.random() * 500 + 1200),
      driveTrain: isSUV ? (Math.random() > 0.3 ? 'AWD' : 'FWD') as 'FWD' | 'RWD' | 'AWD' | '4WD' : 
                  isLuxury ? (Math.random() > 0.5 ? 'RWD' : 'AWD') as 'FWD' | 'RWD' | 'AWD' | '4WD' : 'FWD' as 'FWD' | 'RWD' | 'AWD' | '4WD'
    };
  };

  const generateRandomFeatures = (type: Car['type'], isLuxury: boolean) => {
    const baseFeatures = ['GPS Navigation', 'Bluetooth', 'Air Conditioning'];
    const luxuryFeatures = [
      'Heated Seats', 'Leather Seats', 'Premium Audio', 'Sunroof', 'Memory Seats',
      'Ventilated Seats', 'Massaging Seats', 'Panoramic Roof', 'Heads-up Display', 'Ambient Lighting'
    ];
    const techFeatures = [
      'Backup Camera', 'Parking Sensors', 'Lane Assist', 'Adaptive Cruise Control',
      'Blind Spot Monitoring', 'Emergency Braking', '360 Camera', 'Wireless Charging'
    ];
    
    let selectedFeatures = [...baseFeatures];
    
    if (isLuxury) {
      selectedFeatures.push(...luxuryFeatures.slice(0, Math.floor(Math.random() * 6 + 4)));
    }
    
    selectedFeatures.push(...techFeatures.slice(0, Math.floor(Math.random() * 4 + 2)));
    selectedFeatures.push(...features.slice(0, Math.floor(Math.random() * 3 + 1)));
    
    return [...new Set(selectedFeatures)]; // Remove duplicates
  };

  const cars: Omit<Car, 'id' | 'createdAt' | 'updatedAt'>[] = [];

  // Generate cars for each brand
  brands.forEach(brand => {
    const brandModels = modelsByBrand[brand] || [`${brand} Model`];
    const isLuxuryBrand = ['BMW', 'Mercedes-Benz', 'Audi', 'Lexus', 'Jaguar', 'Land Rover', 'Porsche', 'Ferrari', 'Lamborghini', 'Bentley', 'Rolls-Royce', 'McLaren', 'Aston Martin'].includes(brand);
    const isElectricBrand = brand === 'Tesla';
    
    brandModels.forEach(model => {
      // Generate multiple variants per model (different years, trims, etc.)
      const variants = Math.floor(Math.random() * 3) + 1; // 1-3 variants per model
      
      for (let i = 0; i < variants; i++) {
        const year = 2020 + Math.floor(Math.random() * 5); // 2020-2024
        const type = isElectricBrand ? 'Electric' : 
                    isLuxuryBrand ? (Math.random() > 0.5 ? 'Luxury' : carTypes[Math.floor(Math.random() * carTypes.length)]) :
                    carTypes[Math.floor(Math.random() * carTypes.length)];
        
        const fuelType = isElectricBrand ? 'Electric' : 
                        type === 'Electric' ? 'Electric' :
                        type === 'Hybrid' ? 'Hybrid' :
                        fuelTypes[Math.floor(Math.random() * fuelTypes.length)];
        
        const isLuxury = isLuxuryBrand || type === 'Luxury' || type === 'Supercar';
        const basePrice = isElectricBrand ? Math.floor(Math.random() * 100 + 80) :
                         isLuxury ? Math.floor(Math.random() * 200 + 150) :
                         type === 'Supercar' ? Math.floor(Math.random() * 500 + 300) :
                         Math.floor(Math.random() * 80 + 30);
        
        const plateNumber = `${Math.floor(Math.random() * 900 + 100)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 90 + 10)}`;
        const vin = Array.from({length: 17}, () => Math.random().toString(36).charAt(0).toUpperCase()).join('');
        
        const car: Omit<Car, 'id' | 'createdAt' | 'updatedAt'> = {
          brand,
          model: variants > 1 ? `${model} ${['Base', 'Premium', 'Sport'][i] || 'Limited'}` : model,
          year,
          type,
          fuelType,
          transmission: isElectricBrand ? 'Automatic' : transmissions[Math.floor(Math.random() * transmissions.length)],
          seats: type === 'Sports' || type === 'Coupe' ? (Math.random() > 0.5 ? 2 : 4) :
                type === 'Van' ? Math.floor(Math.random() * 3 + 7) :
                Math.floor(Math.random() * 3 + 5),
          doors: type === 'Sports' || type === 'Coupe' ? 2 : 
                type === 'Van' ? 5 : 4,
          luggage: Math.floor(Math.random() * 300 + 200),
          dailyRate: basePrice,
          location_lat: 33.5731 + (Math.random() - 0.5) * 2, // Around Morocco
          location_lng: -7.5898 + (Math.random() - 0.5) * 4,
          image: `/images/${brand} ${model}.jpg`,
          images: [
            `/images/${brand} ${model}.jpg`,
            `/images/${brand} ${model}-interior.jpg`,
            `/images/${brand} ${model}-side.jpg`
          ],
          features: generateRandomFeatures(type, isLuxury),
          isAvailable: Math.random() > 0.2, // 80% available
          averageRating: Math.random() * 2 + 3, // 3-5 rating
          totalReviews: Math.floor(Math.random() * 50),
          mileage: Math.floor(Math.random() * 50000 + 1000),
          color: colors[Math.floor(Math.random() * colors.length)],
          plateNumber,
          vin,
          insuranceExpiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          nextMaintenanceDate: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          description: `Experience the perfect blend of performance and luxury with this ${year} ${brand} ${model}. ${isElectric ? 'Zero emissions, maximum performance.' : 'Engineered for excellence.'} Located in ${cities[Math.floor(Math.random() * cities.length)]}.`,
          specs: generateRandomSpecs(type, brand),
          availability: [
            {
              startDate: new Date().toISOString().split('T')[0],
              endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              isBooked: false
            }
          ]
        };
        
        cars.push(car);
      }
    });
  });

  return cars;
};

// Generate the complete dataset
export const largeCarsDataset = generateLargeCarsDataset();

console.log(`Generated ${largeCarsDataset.length} cars across ${new Set(largeCarsDataset.map(c => c.brand)).size} brands`);

export default largeCarsDataset;