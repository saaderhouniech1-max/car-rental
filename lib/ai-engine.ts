/**
 * AI Recommendation Engine
 * Provides intelligent car recommendations, predictive pricing, and NLP processing
 */

import { Car } from './car-db';
import { Booking } from './booking-db';
import { User } from './user-db';

export interface UserPreferences {
  carType?: string[];
  budget?: { min: number; max: number };
  transmission?: 'Manual' | 'Automatic' | 'CVT';
  fuelType?: string[];
  seats?: number;
  features?: string[];
  location?: { lat: number; lng: number; radius: number };
  purpose?: 'Business' | 'Leisure' | 'Family' | 'Adventure' | 'Luxury';
  duration?: 'Short-term' | 'Medium-term' | 'Long-term';
}

export interface RecommendationScore {
  carId: string;
  score: number;
  reasons: string[];
  confidence: number;
  category: 'Perfect Match' | 'Great Option' | 'Good Alternative' | 'Consider';
}

export interface CarRecommendation {
  car: Car;
  score: RecommendationScore;
  predictedPrice?: number;
  availabilityScore: number;
  popularityScore: number;
  personalizedScore: number;
}

export interface PricePrediction {
  carId: string;
  basePrice: number;
  recommendedPrice: number;
  confidence: number;
  factors: PricingFactor[];
  dynamicAdjustment: number;
  demandMultiplier: number;
  seasonalMultiplier: number;
}

export interface PricingFactor {
  name: string;
  impact: number;
  description: string;
  weight: number;
}

export interface NLPResult {
  intent: 'search_cars' | 'book_car' | 'get_info' | 'support' | 'pricing' | 'availability' | 'recommendations';
  entities: NLPEntity[];
  response: string;
  confidence: number;
  suggestedActions: string[];
  extractedFilters?: any;
}

export interface NLPEntity {
  type: 'car_type' | 'brand' | 'price' | 'location' | 'feature' | 'date' | 'duration' | 'fuel_type' | 'transmission';
  value: string;
  confidence: number;
  normalized?: string;
}

export interface MarketAnalytics {
  popularCars: { carId: string; bookingCount: number; revenue: number }[];
  demandTrends: { carType: string; demand: number; trend: 'up' | 'down' | 'stable' }[];
  priceOptimization: { carId: string; currentPrice: number; optimalPrice: number; expectedIncrease: number }[];
  customerSegments: CustomerSegment[];
  seasonalPatterns: SeasonalPattern[];
}

export interface CustomerSegment {
  segment: 'Business' | 'Family' | 'Luxury' | 'Budget' | 'Adventure';
  size: number;
  averageSpending: number;
  preferredCarTypes: string[];
  bookingFrequency: number;
}

export interface SeasonalPattern {
  season: 'Spring' | 'Summer' | 'Fall' | 'Winter';
  demandMultiplier: number;
  popularCarTypes: string[];
  averageDuration: number;
}

class AIRecommendationEngine {
  private userProfiles: Map<string, UserPreferences> = new Map();
  private marketData: MarketAnalytics;

  constructor() {
    this.marketData = this.initializeMarketData();
  }

  private initializeMarketData(): MarketAnalytics {
    return {
      popularCars: [
        { carId: 'car-1', bookingCount: 45, revenue: 15750 },
        { carId: 'car-2', bookingCount: 38, revenue: 25080 },
        { carId: 'car-3', bookingCount: 52, revenue: 35100 },
        { carId: 'car-4', bookingCount: 29, revenue: 31320 },
        { carId: 'car-5', bookingCount: 33, revenue: 21780 },
      ],
      demandTrends: [
        { carType: 'Electric', demand: 0.85, trend: 'up' },
        { carType: 'SUV', demand: 0.78, trend: 'stable' },
        { carType: 'Luxury', demand: 0.65, trend: 'up' },
        { carType: 'Sedan', demand: 0.55, trend: 'down' },
        { carType: 'Hybrid', demand: 0.72, trend: 'up' },
      ],
      priceOptimization: [
        { carId: 'car-1', currentPrice: 350, optimalPrice: 375, expectedIncrease: 0.15 },
        { carId: 'car-2', currentPrice: 660, optimalPrice: 695, expectedIncrease: 0.08 },
        { carId: 'car-3', currentPrice: 675, optimalPrice: 650, expectedIncrease: -0.05 },
        { carId: 'car-4', currentPrice: 1080, optimalPrice: 1150, expectedIncrease: 0.12 },
        { carId: 'car-5', currentPrice: 660, optimalPrice: 680, expectedIncrease: 0.05 },
      ],
      customerSegments: [
        {
          segment: 'Business',
          size: 0.35,
          averageSpending: 580,
          preferredCarTypes: ['Sedan', 'Luxury', 'Electric'],
          bookingFrequency: 2.3
        },
        {
          segment: 'Family',
          size: 0.28,
          averageSpending: 420,
          preferredCarTypes: ['SUV', 'Hybrid', 'Sedan'],
          bookingFrequency: 1.8
        },
        {
          segment: 'Luxury',
          size: 0.15,
          averageSpending: 950,
          preferredCarTypes: ['Luxury', 'Convertible', 'Electric'],
          bookingFrequency: 1.2
        },
        {
          segment: 'Budget',
          size: 0.22,
          averageSpending: 280,
          preferredCarTypes: ['Hatchback', 'Sedan'],
          bookingFrequency: 3.1
        }
      ],
      seasonalPatterns: [
        {
          season: 'Spring',
          demandMultiplier: 1.1,
          popularCarTypes: ['Convertible', 'SUV', 'Electric'],
          averageDuration: 4.2
        },
        {
          season: 'Summer',
          demandMultiplier: 1.3,
          popularCarTypes: ['Convertible', 'Luxury', 'SUV'],
          averageDuration: 6.8
        },
        {
          season: 'Fall',
          demandMultiplier: 0.9,
          popularCarTypes: ['SUV', 'Sedan', 'Hybrid'],
          averageDuration: 3.5
        },
        {
          season: 'Winter',
          demandMultiplier: 0.8,
          popularCarTypes: ['SUV', 'Sedan'],
          averageDuration: 2.8
        }
      ]
    };
  }

  // Machine Learning Recommendation System
  async getPersonalizedRecommendations(
    userId: string,
    cars: Car[],
    userBookings: Booking[],
    preferences?: UserPreferences,
    limit: number = 6
  ): Promise<CarRecommendation[]> {
    // Build user profile from historical data
    const userProfile = this.buildUserProfile(userId, userBookings, preferences);
    
    // Calculate recommendation scores for each car
    const scoredCars = cars.map(car => {
      const score = this.calculateCarScore(car, userProfile, userBookings);
      const predictedPrice = this.predictOptimalPrice(car, userProfile);
      
      return {
        car,
        score,
        predictedPrice,
        availabilityScore: this.calculateAvailabilityScore(car),
        popularityScore: this.calculatePopularityScore(car.id),
        personalizedScore: score.score
      };
    });

    // Sort by total score and return top recommendations
    scoredCars.sort((a, b) => b.score.score - a.score.score);
    
    return scoredCars.slice(0, limit);
  }

  private buildUserProfile(userId: string, bookings: Booking[], preferences?: UserPreferences): UserPreferences {
    // Extract patterns from user's booking history
    const carTypes = new Set<string>();
    const features = new Set<string>();
    let totalSpent = 0;
    let bookingCount = 0;

    bookings.forEach(booking => {
      if (booking.car) {
        carTypes.add(booking.car.type);
        booking.car.features.forEach(feature => features.add(feature));
        totalSpent += booking.totalAmount;
        bookingCount++;
      }
    });

    const averageSpending = bookingCount > 0 ? totalSpent / bookingCount : 500;
    
    const profile: UserPreferences = {
      carType: Array.from(carTypes),
      budget: {
        min: Math.max(0, averageSpending * 0.7),
        max: averageSpending * 1.5
      },
      features: Array.from(features),
      purpose: this.inferPurpose(bookings),
      duration: this.inferPreferredDuration(bookings),
      ...preferences // Override with explicit preferences
    };

    this.userProfiles.set(userId, profile);
    return profile;
  }

  private calculateCarScore(car: Car, userProfile: UserPreferences, bookings: Booking[]): RecommendationScore {
    let score = 0;
    const reasons: string[] = [];
    const maxScore = 100;

    // Car type preference (25% weight)
    if (userProfile.carType?.includes(car.type)) {
      score += 25;
      reasons.push(`Matches your preferred car type: ${car.type}`);
    }

    // Budget alignment (20% weight)
    if (userProfile.budget) {
      if (car.dailyRate >= userProfile.budget.min && car.dailyRate <= userProfile.budget.max) {
        score += 20;
        reasons.push('Fits within your budget range');
      } else if (car.dailyRate < userProfile.budget.max * 1.2) {
        score += 10;
        reasons.push('Slightly above budget but good value');
      }
    }

    // Feature matching (15% weight)
    if (userProfile.features && userProfile.features.length > 0) {
      const matchingFeatures = car.features.filter(feature => 
        userProfile.features!.includes(feature)
      );
      const featureScore = (matchingFeatures.length / userProfile.features.length) * 15;
      score += featureScore;
      if (matchingFeatures.length > 0) {
        reasons.push(`Has ${matchingFeatures.length} features you like`);
      }
    }

    // Rating and reviews (10% weight)
    if (car.averageRating >= 4.0) {
      score += 10;
      reasons.push(`Highly rated (${car.averageRating}/5.0)`);
    } else if (car.averageRating >= 3.5) {
      score += 5;
    }

    // Availability (10% weight)
    if (car.isAvailable) {
      score += 10;
      reasons.push('Currently available for booking');
    }

    // Market trends (5% weight)
    const trend = this.marketData.demandTrends.find(t => t.carType === car.type);
    if (trend && trend.trend === 'up') {
      score += 5;
      reasons.push('Trending upward in popularity');
    }

    // Determine confidence and category
    const confidence = this.calculateConfidence(userProfile, bookings.length);
    let category: RecommendationScore['category'];
    if (score >= 80) category = 'Perfect Match';
    else if (score >= 60) category = 'Great Option';
    else if (score >= 40) category = 'Good Alternative';
    else category = 'Consider';

    return {
      carId: car.id,
      score: Math.min(score, maxScore),
      reasons,
      confidence,
      category
    };
  }

  private calculateAvailabilityScore(car: Car): number {
    if (!car.isAvailable) return 0;
    const bookedDays = car.availability.filter(a => a.isBooked).length;
    const totalDays = car.availability.length;
    return totalDays > 0 ? ((totalDays - bookedDays) / totalDays) * 100 : 100;
  }

  private calculatePopularityScore(carId: string): number {
    const popularCar = this.marketData.popularCars.find(p => p.carId === carId);
    if (!popularCar) return 50;
    const maxBookings = Math.max(...this.marketData.popularCars.map(p => p.bookingCount));
    return (popularCar.bookingCount / maxBookings) * 100;
  }

  private predictOptimalPrice(car: Car, userProfile: UserPreferences): number {
    const baseDemandMultiplier = this.calculateDemandMultiplier(car.type);
    const seasonalMultiplier = this.getSeasonalMultiplier();
    const userBudgetFactor = this.calculateBudgetFactor(car.dailyRate, userProfile);
    
    return car.dailyRate * baseDemandMultiplier * seasonalMultiplier * userBudgetFactor;
  }

  private calculateDemandMultiplier(carType: string): number {
    const trend = this.marketData.demandTrends.find(t => t.carType === carType);
    return trend ? trend.demand : 1.0;
  }

  private getSeasonalMultiplier(): number {
    const currentSeason = this.getCurrentSeason();
    const seasonData = this.marketData.seasonalPatterns.find(s => s.season === currentSeason);
    return seasonData ? seasonData.demandMultiplier : 1.0;
  }

  private calculateBudgetFactor(price: number, userProfile: UserPreferences): number {
    if (!userProfile.budget) return 1.0;
    const midpoint = (userProfile.budget.min + userProfile.budget.max) / 2;
    if (price <= midpoint) return 1.0;
    if (price <= userProfile.budget.max) return 0.95;
    return 0.85;
  }

  private getCurrentSeason(): SeasonalPattern['season'] {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'Spring';
    if (month >= 5 && month <= 7) return 'Summer';
    if (month >= 8 && month <= 10) return 'Fall';
    return 'Winter';
  }

  private inferPurpose(bookings: Booking[]): UserPreferences['purpose'] {
    const totalAmount = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const avgAmount = bookings.length > 0 ? totalAmount / bookings.length : 0;
    
    if (avgAmount > 800) return 'Luxury';
    if (avgAmount > 500) return 'Business';
    
    const weekendBookings = bookings.filter(b => {
      const startDay = new Date(b.startDate).getDay();
      return startDay === 0 || startDay === 6;
    });
    
    if (weekendBookings.length / bookings.length > 0.6) return 'Leisure';
    return 'Family';
  }

  private inferPreferredDuration(bookings: Booking[]): UserPreferences['duration'] {
    if (bookings.length === 0) return 'Short-term';
    
    const avgDuration = bookings.reduce((sum, b) => {
      const start = new Date(b.startDate);
      const end = new Date(b.endDate);
      return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    }, 0) / bookings.length;
    
    if (avgDuration > 7) return 'Long-term';
    if (avgDuration > 3) return 'Medium-term';
    return 'Short-term';
  }

  private calculateConfidence(userProfile: UserPreferences, bookingHistory: number): number {
    let confidence = 0.5;
    confidence += Math.min(bookingHistory * 0.1, 0.3);
    if (userProfile.carType && userProfile.carType.length > 0) confidence += 0.1;
    if (userProfile.budget) confidence += 0.1;
    if (userProfile.features && userProfile.features.length > 0) confidence += 0.1;
    return Math.min(confidence, 1.0);
  }

  // Market Analytics
  async getMarketAnalytics(): Promise<MarketAnalytics> {
    return this.marketData;
  }

  // Predictive Pricing System
  async getPricePrediction(carId: string, startDate: string, endDate: string): Promise<PricePrediction> {
    const factors: PricingFactor[] = [
      {
        name: 'Market Demand',
        impact: 0.15,
        description: 'Current market demand for this car type',
        weight: 0.3
      },
      {
        name: 'Seasonal Trends',
        impact: this.getSeasonalMultiplier() - 1,
        description: 'Seasonal demand variations',
        weight: 0.2
      },
      {
        name: 'Availability',
        impact: 0.05,
        description: 'Car availability during requested period',
        weight: 0.15
      }
    ];

    const demandMultiplier = this.calculateDemandMultiplier('SUV');
    const seasonalMultiplier = this.getSeasonalMultiplier();
    const dynamicAdjustment = factors.reduce((sum, factor) => 
      sum + (factor.impact * factor.weight), 0
    );

    const optimization = this.marketData.priceOptimization.find(p => p.carId === carId);
    const basePrice = optimization?.currentPrice || 500;
    const recommendedPrice = basePrice * (1 + dynamicAdjustment);

    return {
      carId,
      basePrice,
      recommendedPrice: Math.round(recommendedPrice * 100) / 100,
      confidence: 0.85,
      factors,
      dynamicAdjustment,
      demandMultiplier,
      seasonalMultiplier
    };
  }
}

// Export singleton instance
export const aiEngine = new AIRecommendationEngine();