'use client';

import { useState, useEffect, useCallback } from 'react';
import { ScrollReveal } from "@/components/scroll-reveal"
import { CarFilters } from "@/components/car-filters"
import { CarCard } from "@/components/car-card"
import { Lazy3DViewer, LazyARPreview, LazyContainer } from "@/components/lazy-loader"
import { usePerformance } from '@/hooks/use-performance'
import { apiClient, Car } from '@/lib/api';
import { Loader2, Brain, AlertCircle, Eye, Camera, Zap, Car as CarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';

interface Filters {
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  fuelType?: string;
  seats?: number;
  transmission?: string;
}

export default function CarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<Filters>({});
  const [aiRecommendations, setAiRecommendations] = useState<Car[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState<'grid' | '3d' | 'ar'>('grid');
  
  // Ensure filteredCars is always an array
  useEffect(() => {
    if (!Array.isArray(filteredCars)) {
      setFilteredCars([]);
    }
  }, [filteredCars]);
  
  // Performance monitoring
  const { startMeasurement, endMeasurement } = usePerformance('CarsPage');

  useEffect(() => {
    startMeasurement('cars-load');
    loadCars();
    loadAIRecommendations();
  }, [startMeasurement]);

  useEffect(() => {
    if (cars.length > 0) {
      startMeasurement('cars-filter');
      applyFilters();
      endMeasurement('cars-filter');
    }
  }, [filters, cars, startMeasurement, endMeasurement]);

  const loadCars = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getCars();
      
      // Ensure response is an array
      if (Array.isArray(response)) {
        setCars(response);
        setFilteredCars(response);
      } else {
        console.warn('API returned non-array response:', response);
        setMockData();
      }
      
      endMeasurement('cars-load');
    } catch (error: any) {
      console.error('Failed to load cars:', error);
      setError(error.message || 'Failed to load cars');
      // Fallback to mock data
      setMockData();
      endMeasurement('cars-load');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAIRecommendations = async () => {
    try {
      const recommendations = await apiClient.getAIRecommendations();
      
      // Ensure recommendations is an array
      if (Array.isArray(recommendations)) {
        setAiRecommendations(recommendations);
      } else {
        console.warn('AI recommendations is not an array:', recommendations);
        setAiRecommendations([]);
      }
    } catch (error) {
      console.error('Failed to load AI recommendations:', error);
      setAiRecommendations([]);
    }
  };

  const setMockData = () => {
    const mockCars: Car[] = [
      {
        id: "1",
        brand: "BMW",
        model: "3 Series",
        year: 2023,
        type: "Sedan",
        fuelType: "Petrol",
        transmission: "Automatic",
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 89,
        image: "/images/BMW 3 Series.jpg",
        features: ["GPS Navigation", "Bluetooth", "Air Conditioning", "Premium Audio"],
        isAvailable: true,
        averageRating: 4.5,
        totalReviews: 125,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "2",
        brand: "Mercedes",
        model: "C-Class",
        year: 2023,
        type: "Sedan",
        fuelType: "Petrol",
        transmission: "Automatic",
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 95,
        image: "/images/Mercedes C-Class.webp",
        features: ["Leather Interior", "Sunroof", "Advanced Safety", "Premium Sound"],
        isAvailable: true,
        averageRating: 4.7,
        totalReviews: 178,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "3",
        brand: "Audi",
        model: "A4",
        year: 2023,
        type: "Sedan",
        fuelType: "Petrol",
        transmission: "Automatic",
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 85,
        image: "/images/Audi A4.jpg",
        features: ["Quattro AWD", "Virtual Cockpit", "Premium Sound", "Sport Package"],
        isAvailable: true,
        averageRating: 4.4,
        totalReviews: 155,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "4",
        brand: "Tesla",
        model: "Model 3",
        year: 2023,
        type: "Electric",
        fuelType: "Electric",
        transmission: "Automatic",
        seats: 5,
        doors: 4,
        luggage: 2,
        dailyRate: 110,
        image: "/images/Tesla Model 3.jpg",
        features: ["Autopilot", "Supercharging", "Premium Connectivity", "Glass Roof"],
        isAvailable: true,
        averageRating: 4.8,
        totalReviews: 289,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "5",
        brand: "Range Rover",
        model: "Sport",
        year: 2023,
        type: "SUV",
        fuelType: "Petrol",
        transmission: "Automatic",
        seats: 7,
        doors: 5,
        luggage: 4,
        dailyRate: 150,
        image: "/images/Range Rover Sport.webp",
        features: ["All-Terrain", "Luxury Interior", "Tow Package", "Premium Audio"],
        isAvailable: true,
        averageRating: 4.6,
        totalReviews: 187,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "6",
        brand: "Porsche",
        model: "Cayenne",
        year: 2023,
        type: "SUV",
        fuelType: "Petrol",
        transmission: "Automatic",
        seats: 5,
        doors: 5,
        luggage: 3,
        dailyRate: 180,
        image: "/images/Porsche Cayenne.webp",
        features: ["Sport Package", "Panoramic Roof", "Premium Audio", "Sport Exhaust"],
        isAvailable: true,
        averageRating: 4.9,
        totalReviews: 237,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    setCars(mockCars);
    setFilteredCars(mockCars);
  };

  const applyFilters = () => {
    // Ensure cars is always an array
    if (!Array.isArray(cars)) {
      console.warn('cars is not an array:', cars);
      setFilteredCars([]);
      return;
    }

    // Ensure cars array is not empty
    if (cars.length === 0) {
      setFilteredCars([]);
      return;
    }

    let filtered = [...cars];

    if (filters.type && filters.type !== 'all') {
      filtered = filtered.filter(car => car.type.toLowerCase() === filters.type?.toLowerCase());
    }

    if (filters.minPrice) {
      filtered = filtered.filter(car => car.dailyRate >= filters.minPrice!);
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(car => car.dailyRate <= filters.maxPrice!);
    }

    if (filters.fuelType && filters.fuelType !== 'all') {
      filtered = filtered.filter(car => car.fuelType.toLowerCase() === filters.fuelType?.toLowerCase());
    }

    if (filters.seats) {
      filtered = filtered.filter(car => car.seats >= filters.seats!);
    }

    if (filters.transmission && filters.transmission !== 'all') {
      filtered = filtered.filter(car => car.transmission.toLowerCase() === filters.transmission?.toLowerCase());
    }

    // Only show available cars
    filtered = filtered.filter(car => car.isAvailable);

    // Ensure filtered result is an array
    if (!Array.isArray(filtered)) {
      console.warn('filtered result is not an array:', filtered);
      setFilteredCars([]);
      return;
    }

    setFilteredCars(filtered);
  };

  const handleFiltersChange = useCallback((newFilters: Filters) => {
    setFilters(newFilters);
  }, []);

  const refreshCars = async () => {
    await loadCars();
  };

  if (isLoading || !Array.isArray(filteredCars)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading our AI-enhanced fleet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="relative py-32 bg-gray-900 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 to-gray-900/70"></div>
          
          {/* AI Particles Effect */}
          <div className="absolute inset-0">
            {[...Array(15)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-green-400 rounded-full animate-pulse opacity-60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 3}s`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 container mx-auto px-4">
          <ScrollReveal className="text-center">
            <div className="inline-flex items-center space-x-2 bg-green-500/20 backdrop-blur-xl rounded-full px-6 py-3 mb-6">
              <Brain className="h-5 w-5 text-green-400" />
              <span className="text-green-400 font-medium">AI-Enhanced Fleet</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">Smart Car Collection</h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
              Choose from our premium collection of AI-enhanced vehicles, perfectly matched to your needs
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="container mx-auto px-4 py-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-700">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4" />
              <p className="font-medium">Notice:</p>
            </div>
            <p className="mt-1">Currently running in demo mode. {error}</p>
          </div>
        </div>
      )}

      {/* AI Recommendations */}
      {aiRecommendations.length > 0 && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 py-12">
          <div className="container mx-auto px-4">
            <ScrollReveal>
              <div className="text-center mb-8">
                <div className="inline-flex items-center space-x-2 bg-green-100 rounded-full px-4 py-2 mb-4">
                  <Brain className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 font-medium">AI Recommendations</span>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Perfect Matches for You</h2>
                <p className="text-gray-600">Our AI has analyzed your preferences to suggest these vehicles</p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                {aiRecommendations.slice(0, 3).map((car, index) => (
                  <ScrollReveal key={car.id} delay={index * 100}>
                    <div className="relative">
                      <div className="absolute -top-2 -right-2 z-10">
                        <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                          AI Pick
                        </div>
                      </div>
                      <CarCard car={car} />
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      )}

      {/* Enhanced Viewing Modes */}
      <section className="bg-white py-16 border-b">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-blue-100 rounded-full px-6 py-3 mb-6">
                <Zap className="h-5 w-5 text-blue-600" />
                <span className="text-blue-600 font-medium">Advanced Viewing</span>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Experience Cars Like Never Before</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Explore our fleet with cutting-edge 3D visualization and augmented reality technology
              </p>
            </div>
          </ScrollReveal>

          <div className="max-w-7xl mx-auto">
            <Tabs value={activeViewMode} onValueChange={(value) => setActiveViewMode(value as any)} className="w-full">
              <div className="flex justify-center mb-8">
                <TabsList className="grid w-full max-w-md grid-cols-3 bg-gray-100">
                  <TabsTrigger value="grid" className="flex items-center space-x-2">
                    <span>🏁</span>
                    <span>Grid View</span>
                  </TabsTrigger>
                  <TabsTrigger value="3d" className="flex items-center space-x-2">
                    <Eye className="h-4 w-4" />
                    <span>3D Gallery</span>
                  </TabsTrigger>
                  <TabsTrigger value="ar" className="flex items-center space-x-2">
                    <Camera className="h-4 w-4" />
                    <span>AR Preview</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="grid" className="mt-0">
                <ScrollReveal>
                  <Card>
                    <CardContent className="p-8 text-center">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
                          <span className="text-2xl">🏁</span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Classic Grid View</h3>
                        <p className="text-gray-600 max-w-md mx-auto">
                          Browse our collection in the traditional grid layout below with detailed information cards.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </ScrollReveal>
              </TabsContent>

              <TabsContent value="3d" className="mt-0">
                <LazyContainer
                  className="min-h-[600px]"
                  threshold={0.2}
                  fallback={
                    <Card className="h-[600px]">
                      <CardContent className="flex items-center justify-center h-full">
                        <div className="text-center space-y-4">
                          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto">
                            <Eye className="h-8 w-8 text-blue-600 animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <div className="text-lg font-semibold text-gray-900">Loading 3D Gallery</div>
                            <div className="text-sm text-gray-600">Preparing immersive 3D experience...</div>
                          </div>
                          <div className="flex items-center justify-center space-x-2">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  }
                >
                  <Lazy3DViewer />
                </LazyContainer>
              </TabsContent>

              <TabsContent value="ar" className="mt-0">
                <LazyContainer
                  className="min-h-[600px]"
                  threshold={0.2}
                  fallback={
                    <Card className="h-[600px]">
                      <CardContent className="flex items-center justify-center h-full">
                        <div className="text-center space-y-4">
                          <div className="w-16 h-16 bg-pink-100 rounded-2xl flex items-center justify-center mx-auto">
                            <Camera className="h-8 w-8 text-pink-600 animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <div className="text-lg font-semibold text-gray-900">Loading AR Preview</div>
                            <div className="text-sm text-gray-600">Initializing augmented reality engine...</div>
                          </div>
                          <div className="flex items-center justify-center space-x-2">
                            <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  }
                >
                  <LazyARPreview />
                </LazyContainer>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Main Content */}
      {Array.isArray(filteredCars) && (
        <div className="container mx-auto px-4 py-16">
          <div className="flex gap-8">
            <CarFilters onFiltersChange={handleFiltersChange} />

            <div className="flex-1">
              <div className="mb-8">
                <ScrollReveal>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Available Cars</h2>
                      <p className="text-gray-600 mt-1">{filteredCars.length} vehicles found</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Button
                        onClick={refreshCars}
                        variant="outline"
                        size="sm"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Refresh'
                        )}
                      </Button>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-green-600 text-sm font-medium">Real-time Availability</span>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </div>

            {isLoading ? (
              <div className="text-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading cars...</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.isArray(filteredCars) && filteredCars.map((car, index) => (
                  <ScrollReveal key={car.id} delay={index * 50}>
                    <CarCard car={car} />
                  </ScrollReveal>
                ))}
              </div>
            )}

            {(!Array.isArray(filteredCars) || filteredCars.length === 0) && (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CarIcon className="h-8 w-8 text-gray-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No cars found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your filters to see more options.</p>
                <Button onClick={() => setFilters({})} variant="outline">
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  )
}
