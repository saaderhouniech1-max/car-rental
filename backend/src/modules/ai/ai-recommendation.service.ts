import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { Car, CarStatus } from '../../entities/car.entity';
import { Booking } from '../../entities/booking.entity';
import { Review } from '../../entities/review.entity';

export interface UserPreferences {
  preferredBrands?: string[];
  preferredTypes?: string[];
  budgetRange?: { min: number; max: number };
  preferredLocations?: string[];
  passengerCount?: number;
}

export interface CarRecommendation {
  car: Car;
  score: number;
  reasons: string[];
}

export interface DemandPrediction {
  carId: string;
  date: Date;
  predictedDemand: number;
  confidence: number;
  factors: string[];
}

@Injectable()
export class AIRecommendationService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
  ) {}

  /**
   * توصية السيارات بناءً على تفضيلات المستخدم
   */
  async recommendCars(
    userId: string,
    preferences: UserPreferences,
  ): Promise<CarRecommendation[]> {
    // الحصول على تاريخ حجوزات المستخدم
    const userHistory = await this.getUserBookingHistory(userId);
    
    // تحليل تفضيلات المستخدم
    const userPreferences = await this.analyzeUserPreferences(userHistory);
    
    // دمج التفضيلات المقدمة مع التفضيلات المحللة
    const finalPreferences = this.mergePreferences(userPreferences, preferences);
    
    // الحصول على جميع السيارات المتاحة
    const availableCars = await this.carRepository.find({
      where: { status: CarStatus.AVAILABLE },
    });
    
    // تطبيق خوارزمية التوصيات
    const recommendations = await this.applyRecommendationAlgorithm(
      availableCars,
      finalPreferences,
    );
    
    return recommendations;
  }

  /**
   * التنبؤ بالطلب على السيارة
   */
  async predictDemand(
    carId: string,
    dateRange: { start: Date; end: Date },
  ): Promise<DemandPrediction[]> {
    // الحصول على البيانات التاريخية
    const historicalData = await this.getHistoricalData(carId, dateRange);
    
    // تطبيق نموذج التنبؤ
    const predictions = await this.applyPredictionModel(historicalData);
    
    return predictions;
  }

  /**
   * تحليل تفضيلات المستخدم من التاريخ
   */
  private async analyzeUserPreferences(bookings: Booking[]): Promise<UserPreferences> {
    const preferences: UserPreferences = {
      preferredBrands: [],
      preferredTypes: [],
      budgetRange: { min: 0, max: 0 },
      preferredLocations: [],
      passengerCount: 0,
    };

    if (bookings.length === 0) {
      return preferences;
    }

    // تحليل العلامات التجارية المفضلة
    const brandCounts = new Map<string, number>();
    const typeCounts = new Map<string, number>();
    const locationCounts = new Map<string, number>();
    const prices: number[] = [];
    const passengerCounts: number[] = [];

    for (const booking of bookings) {
      const car = await this.carRepository.findOne({
        where: { id: booking.car_id },
      });

      if (car) {
        // عد العلامات التجارية
        brandCounts.set(car.brand, (brandCounts.get(car.brand) || 0) + 1);
        
        // عد أنواع السيارات
        const carType = this.getCarType(car);
        typeCounts.set(carType, (typeCounts.get(carType) || 0) + 1);
        
        // جمع الأسعار
        prices.push(car.daily_rate);
        
        // جمع عدد الركاب
        passengerCounts.push(car.seats);
      }

      // عد المواقع
      if (booking.pickup_location) {
        locationCounts.set(
          booking.pickup_location,
          (locationCounts.get(booking.pickup_location) || 0) + 1,
        );
      }
    }

    // تحديد العلامات التجارية المفضلة (أعلى 3)
    preferences.preferredBrands = Array.from(brandCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([brand]) => brand);

    // تحديد أنواع السيارات المفضلة
    preferences.preferredTypes = Array.from(typeCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([type]) => type);

    // حساب نطاق الميزانية
    if (prices.length > 0) {
      preferences.budgetRange = {
        min: Math.min(...prices) * 0.8,
        max: Math.max(...prices) * 1.2,
      };
    }

    // تحديد المواقع المفضلة
    preferences.preferredLocations = Array.from(locationCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([location]) => location);

    // حساب عدد الركاب المفضل
    if (passengerCounts.length > 0) {
      preferences.passengerCount = Math.round(
        passengerCounts.reduce((a, b) => a + b, 0) / passengerCounts.length,
      );
    }

    return preferences;
  }

  /**
   * دمج التفضيلات
   */
  private mergePreferences(
    analyzed: UserPreferences,
    provided: UserPreferences,
  ): UserPreferences {
    return {
      preferredBrands: provided.preferredBrands || analyzed.preferredBrands,
      preferredTypes: provided.preferredTypes || analyzed.preferredTypes,
      budgetRange: provided.budgetRange || analyzed.budgetRange,
      preferredLocations: provided.preferredLocations || analyzed.preferredLocations,
      passengerCount: provided.passengerCount || analyzed.passengerCount,
    };
  }

  /**
   * تطبيق خوارزمية التوصيات
   */
  private async applyRecommendationAlgorithm(
    cars: Car[],
    preferences: UserPreferences,
  ): Promise<CarRecommendation[]> {
    const recommendations: CarRecommendation[] = [];

    for (const car of cars) {
      let score = 0;
      const reasons: string[] = [];

      // تقييم العلامة التجارية
      if (preferences.preferredBrands?.includes(car.brand)) {
        score += 30;
        reasons.push(`علامة تجارية مفضلة: ${car.brand}`);
      }

      // تقييم نوع السيارة
      const carType = this.getCarType(car);
      if (preferences.preferredTypes?.includes(carType)) {
        score += 25;
        reasons.push(`نوع السيارة المفضل: ${carType}`);
      }

      // تقييم السعر
      if (preferences.budgetRange) {
        if (car.daily_rate >= preferences.budgetRange.min && 
            car.daily_rate <= preferences.budgetRange.max) {
          score += 20;
          reasons.push('السعر ضمن نطاق الميزانية');
        }
      }

      // تقييم عدد المقاعد
      if (preferences.passengerCount && car.seats >= preferences.passengerCount) {
        score += 15;
        reasons.push(`عدد المقاعد مناسب: ${car.seats}`);
      }

      // تقييم التقييمات
      const reviews = await this.reviewRepository.find({
        where: { car_id: car.id },
      });

      if (reviews.length > 0) {
        const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
        if (avgRating >= 4) {
          score += 10;
          reasons.push(`تقييم ممتاز: ${avgRating.toFixed(1)}/5`);
        }
      }

      if (score > 0) {
        recommendations.push({
          car,
          score,
          reasons,
        });
      }
    }

    // ترتيب التوصيات حسب النقاط
    return recommendations.sort((a, b) => b.score - a.score);
  }

  /**
   * الحصول على تاريخ حجوزات المستخدم
   */
  private async getUserBookingHistory(userId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { user_id: userId },
      relations: ['car'],
    });
  }

  /**
   * الحصول على البيانات التاريخية
   */
  private async getHistoricalData(
    carId: string,
    dateRange: { start: Date; end: Date },
  ): Promise<any[]> {
    return this.bookingRepository.find({
      where: {
        car_id: carId,
        start_date: dateRange.start,
        end_date: dateRange.end,
      },
    });
  }

  /**
   * تطبيق نموذج التنبؤ
   */
  private async applyPredictionModel(historicalData: any[]): Promise<DemandPrediction[]> {
    // نموذج تنبؤ بسيط - يمكن تطويره لاحقاً
    const predictions: DemandPrediction[] = [];
    
    // تحليل البيانات التاريخية
    const demandByDay = new Map<string, number>();
    
    for (const booking of historicalData) {
      const dateKey = booking.start_date.toISOString().split('T')[0];
      demandByDay.set(dateKey, (demandByDay.get(dateKey) || 0) + 1);
    }

    // إنشاء تنبؤات للـ 30 يوم القادمة
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + i);
      const dateKey = futureDate.toISOString().split('T')[0];
      
      // تنبؤ بسيط بناءً على المتوسط التاريخي
      const historicalDemand = demandByDay.get(dateKey) || 0;
      const avgDemand = Array.from(demandByDay.values()).reduce((a, b) => a + b, 0) / demandByDay.size;
      
      predictions.push({
        carId: historicalData[0]?.car_id || '',
        date: futureDate,
        predictedDemand: Math.round(avgDemand * 0.8 + historicalDemand * 0.2),
        confidence: 0.7,
        factors: ['متوسط تاريخي', 'أنماط موسمية'],
      });
    }

    return predictions;
  }

  /**
   * تحديد نوع السيارة
   */
  private getCarType(car: Car): string {
    if (car.seats >= 7) return 'SUV';
    if (car.seats >= 5) return 'Sedan';
    if (car.seats >= 3) return 'Compact';
    return 'Small';
  }
}
