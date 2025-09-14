import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MLModel, ModelType, ModelStatus } from './entities/ml-model.entity';
import { PredictionLog } from './entities/prediction-log.entity';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';

@Injectable()
export class AdvancedMLService {
  private readonly logger = new Logger(AdvancedMLService.name);

  constructor(
    @InjectRepository(MLModel)
    private mlModelRepository: Repository<MLModel>,
    @InjectRepository(PredictionLog)
    private predictionLogRepository: Repository<PredictionLog>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  // Basic Model Management
  async createModel(modelData: Partial<MLModel>): Promise<MLModel> {
    const model = this.mlModelRepository.create(modelData);
    return await this.mlModelRepository.save(model);
  }

  async getActiveModels(): Promise<MLModel[]> {
    return await this.mlModelRepository.find({
      where: { status: ModelStatus.ACTIVE },
    });
  }

  async getModelById(id: string): Promise<MLModel> {
    return await this.mlModelRepository.findOne({ where: { id } });
  }

  async updateModel(id: string, updateData: Partial<MLModel>): Promise<MLModel> {
    await this.mlModelRepository.update(id, updateData);
    return await this.getModelById(id);
  }

  // Basic Recommendation System
  async getCarRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    const startTime = Date.now();
    
    try {
      // Get user preferences and history
      const user = await this.userRepository.findOne({ where: { id: userId } });
      const userBookings = await this.bookingRepository.find({
        where: { user_id: userId },
        relations: ['car'],
      });

      // Simple collaborative filtering logic
      const recommendations = await this.generateRecommendations(user, userBookings, limit);
      
      // Log prediction
      await this.logPrediction({
        modelId: 'recommendation-model',
        input: JSON.stringify({ userId, limit }),
        output: JSON.stringify(recommendations),
        confidence: 0.85,
        processingTime: Date.now() - startTime,
        metadata: { algorithm: 'collaborative_filtering' },
      });

      return recommendations;
    } catch (error) {
      await this.logPrediction({
        modelId: 'recommendation-model',
        input: JSON.stringify({ userId, limit }),
        output: JSON.stringify({ error: error.message }),
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
      });
      throw error;
    }
  }

  // Basic Demand Prediction
  async predictCarDemand(carId: string, days: number = 30): Promise<any> {
    const startTime = Date.now();
    
    try {
      // Get historical booking data
      const historicalBookings = await this.bookingRepository.find({
        where: { car_id: carId },
        order: { created_at: 'DESC' },
        take: 100,
      });

      // Simple time series prediction
      const demandPrediction = await this.generateDemandPrediction(historicalBookings, days);
      
      await this.logPrediction({
        modelId: 'demand-prediction-model',
        input: JSON.stringify({ carId, days }),
        output: JSON.stringify(demandPrediction),
        confidence: 0.78,
        processingTime: Date.now() - startTime,
        metadata: { algorithm: 'time_series_analysis' },
      });

      return demandPrediction;
    } catch (error) {
      await this.logPrediction({
        modelId: 'demand-prediction-model',
        input: JSON.stringify({ carId, days }),
        output: JSON.stringify({ error: error.message }),
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
      });
      throw error;
    }
  }

  // Basic Dynamic Pricing
  async calculateDynamicPrice(carId: string, date: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      const car = await this.carRepository.findOne({ where: { id: carId } });
      const demandPrediction = await this.predictCarDemand(carId, 7);
      
      // Simple dynamic pricing logic
      const dynamicPrice = await this.generateDynamicPrice(car, demandPrediction, date);
      
      await this.logPrediction({
        modelId: 'dynamic-pricing-model',
        input: JSON.stringify({ carId, date }),
        output: JSON.stringify(dynamicPrice),
        confidence: 0.82,
        processingTime: Date.now() - startTime,
        metadata: { algorithm: 'demand_based_pricing' },
      });

      return dynamicPrice;
    } catch (error) {
      await this.logPrediction({
        modelId: 'dynamic-pricing-model',
        input: JSON.stringify({ carId, date }),
        output: JSON.stringify({ error: error.message }),
        isError: true,
        errorMessage: error.message,
        processingTime: Date.now() - startTime,
      });
      throw error;
    }
  }

  // Helper methods for basic ML logic
  private async generateRecommendations(user: User, userBookings: Booking[], limit: number): Promise<any[]> {
    // Simple recommendation logic based on user preferences
    const userPreferences = this.extractUserPreferences(userBookings);
    
    const availableCars = await this.carRepository.find({
      where: { isAvailable: true },
      take: limit * 2, // Get more cars to filter
    });

    // Score cars based on user preferences
    const scoredCars = availableCars.map(car => ({
      ...car,
      score: this.calculateCarScore(car, userPreferences),
    }));

    // Return top scored cars
    return scoredCars
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private async generateDemandPrediction(bookings: Booking[], days: number): Promise<any> {
    // Simple demand prediction based on historical data
    const dailyBookings = this.aggregateBookingsByDay(bookings);
    const averageDailyDemand = this.calculateAverageDemand(dailyBookings);
    
    return {
      predictedDemand: Array.from({ length: days }, () => averageDailyDemand),
      confidence: 0.78,
      factors: ['historical_data', 'seasonal_trends'],
    };
  }

  private async generateDynamicPrice(car: Car, demandPrediction: any, date: string): Promise<any> {
    const basePrice = car.daily_rate;
    const demandFactor = demandPrediction.predictedDemand[0] / 10; // Normalize demand
    
    // Simple dynamic pricing formula
    const dynamicPrice = basePrice * (1 + (demandFactor - 0.5) * 0.3);
    
    return {
      originalPrice: basePrice,
      dynamicPrice: Math.round(dynamicPrice),
      demandFactor,
      date,
    };
  }

  private extractUserPreferences(bookings: Booking[]): any {
    // Extract user preferences from booking history
    const carTypes = bookings.map(b => b.car?.fuel_type).filter(Boolean);
    const priceRanges = bookings.map(b => b.car?.daily_rate).filter(Boolean);
    
    return {
      preferredTypes: this.getMostFrequent(carTypes),
      preferredPriceRange: {
        min: Math.min(...priceRanges),
        max: Math.max(...priceRanges),
        average: priceRanges.reduce((a, b) => a + b, 0) / priceRanges.length,
      },
    };
  }

  private calculateCarScore(car: Car, preferences: any): number {
    let score = 0;
    
    // Type preference score
    if (preferences.preferredTypes.includes(car.fuel_type)) {
      score += 0.3;
    }
    
    // Price preference score
    const avgPrice = preferences.preferredPriceRange.average;
    const priceDiff = Math.abs(car.daily_rate - avgPrice) / avgPrice;
    score += Math.max(0, 0.4 - priceDiff);
    
    // Rating score
    score += (car.averageRating || 0) * 0.2;
    
    // Availability score
    score += car.isAvailable ? 0.1 : 0;
    
    return score;
  }

  private aggregateBookingsByDay(bookings: Booking[]): Record<string, number> {
    const dailyBookings: Record<string, number> = {};
    
    bookings.forEach(booking => {
      const date = booking.created_at.toISOString().split('T')[0];
      dailyBookings[date] = (dailyBookings[date] || 0) + 1;
    });
    
    return dailyBookings;
  }

  private calculateAverageDemand(dailyBookings: Record<string, number>): number {
    const values = Object.values(dailyBookings);
    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  }

  private getMostFrequent(array: any[]): any[] {
    const frequency: Record<string, number> = {};
    array.forEach(item => {
      frequency[item] = (frequency[item] || 0) + 1;
    });
    
    const maxFreq = Math.max(...Object.values(frequency));
    return Object.keys(frequency).filter(key => frequency[key] === maxFreq);
  }

  private async logPrediction(logData: Partial<PredictionLog>): Promise<void> {
    try {
      const log = this.predictionLogRepository.create(logData);
      await this.predictionLogRepository.save(log);
    } catch (error) {
      this.logger.error('Failed to log prediction', error);
    }
  }
}
