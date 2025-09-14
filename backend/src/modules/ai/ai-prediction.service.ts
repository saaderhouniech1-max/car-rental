import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Booking } from '../../entities/booking.entity';
import { Car, CarStatus } from '../../entities/car.entity';
import { Payment, PaymentStatus } from '../../entities/payment.entity';

export interface RevenuePrediction {
  date: Date;
  predictedRevenue: number;
  confidence: number;
  factors: string[];
}

export interface DemandForecast {
  carId: string;
  date: Date;
  predictedDemand: number;
  confidence: number;
  seasonality: number;
}

export interface PriceOptimization {
  carId: string;
  currentPrice: number;
  recommendedPrice: number;
  expectedRevenue: number;
  confidence: number;
}

export interface MaintenancePrediction {
  carId: string;
  nextMaintenanceDate: Date;
  maintenanceType: string;
  confidence: number;
  estimatedCost: number;
}

@Injectable()
export class AIPredictionService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  /**
   * التنبؤ بالإيرادات المستقبلية
   */
  async predictRevenue(dateRange: { start: Date; end: Date }): Promise<RevenuePrediction[]> {
    // الحصول على البيانات التاريخية
    const historicalData = await this.getHistoricalRevenueData(dateRange);
    
    // تطبيق نموذج التنبؤ
    const predictions = await this.applyRevenuePredictionModel(historicalData);
    
    return predictions;
  }

  /**
   * توقعات الطلب على السيارات
   */
  async forecastDemand(carId: string, days: number = 30): Promise<DemandForecast[]> {
    // الحصول على بيانات الحجوزات التاريخية
    const historicalBookings = await this.getHistoricalBookings(carId);
    
    // تحليل الأنماط الموسمية
    const seasonality = this.analyzeSeasonality(historicalBookings);
    
    // تطبيق نموذج التنبؤ
    const forecasts = await this.applyDemandForecastModel(historicalBookings, seasonality, days);
    
    return forecasts;
  }

  /**
   * تحسين الأسعار بناءً على الطلب
   */
  async optimizePricing(carId: string): Promise<PriceOptimization> {
    // الحصول على بيانات السيارة
    const car = await this.carRepository.findOne({ where: { id: carId } });
    if (!car) {
      throw new Error('Car not found');
    }

    // تحليل الطلب الحالي
    const demandAnalysis = await this.analyzeCurrentDemand(carId);
    
    // تحليل المنافسة
    const competitionAnalysis = await this.analyzeCompetition(car);
    
    // حساب السعر الأمثل
    const optimalPrice = this.calculateOptimalPrice(car, demandAnalysis, competitionAnalysis);
    
    // حساب الإيرادات المتوقعة
    const expectedRevenue = this.calculateExpectedRevenue(car, optimalPrice, demandAnalysis);
    
    return {
      carId,
      currentPrice: car.daily_rate,
      recommendedPrice: optimalPrice,
      expectedRevenue,
      confidence: 0.8,
    };
  }

  /**
   * التنبؤ بمواعيد الصيانة
   */
  async predictMaintenance(carId: string): Promise<MaintenancePrediction> {
    // الحصول على بيانات السيارة
    const car = await this.carRepository.findOne({ where: { id: carId } });
    if (!car) {
      throw new Error('Car not found');
    }

    // تحليل استخدام السيارة
    const usageAnalysis = await this.analyzeCarUsage(carId);
    
    // حساب موعد الصيانة القادم
    const nextMaintenance = this.calculateNextMaintenance(car, usageAnalysis);
    
    // تحديد نوع الصيانة
    const maintenanceType = this.determineMaintenanceType(usageAnalysis);
    
    // تقدير التكلفة
    const estimatedCost = this.estimateMaintenanceCost(maintenanceType, car);
    
    return {
      carId,
      nextMaintenanceDate: nextMaintenance,
      maintenanceType,
      confidence: 0.85,
      estimatedCost,
    };
  }

  /**
   * الحصول على بيانات الإيرادات التاريخية
   */
  private async getHistoricalRevenueData(dateRange: { start: Date; end: Date }): Promise<any[]> {
    return this.paymentRepository.find({
      where: {
        created_at: Between(dateRange.start, dateRange.end),
        status: PaymentStatus.COMPLETED,
      },
    });
  }

  /**
   * تطبيق نموذج التنبؤ بالإيرادات
   */
  private async applyRevenuePredictionModel(historicalData: any[]): Promise<RevenuePrediction[]> {
    const predictions: RevenuePrediction[] = [];
    
    // تحليل البيانات التاريخية
    const revenueByDay = new Map<string, number>();
    
    for (const payment of historicalData) {
      const dateKey = payment.created_at.toISOString().split('T')[0];
      revenueByDay.set(dateKey, (revenueByDay.get(dateKey) || 0) + payment.amount);
    }

    // إنشاء تنبؤات للـ 30 يوم القادمة
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + i);
      const dateKey = futureDate.toISOString().split('T')[0];
      
      // تنبؤ بسيط بناءً على المتوسط التاريخي
      const historicalRevenue = revenueByDay.get(dateKey) || 0;
      const avgRevenue = Array.from(revenueByDay.values()).reduce((a, b) => a + b, 0) / revenueByDay.size;
      
      // تطبيق عوامل موسمية
      const seasonalFactor = this.getSeasonalFactor(futureDate);
      const predictedRevenue = (avgRevenue * 0.7 + historicalRevenue * 0.3) * seasonalFactor;
      
      predictions.push({
        date: futureDate,
        predictedRevenue: Math.round(predictedRevenue),
        confidence: 0.75,
        factors: ['متوسط تاريخي', 'أنماط موسمية', 'اتجاهات السوق'],
      });
    }

    return predictions;
  }

  /**
   * الحصول على بيانات الحجوزات التاريخية
   */
  private async getHistoricalBookings(carId: string): Promise<Booking[]> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    return this.bookingRepository.find({
      where: {
        car_id: carId,
        created_at: sixMonthsAgo,
      },
    });
  }

  /**
   * تحليل الأنماط الموسمية
   */
  private analyzeSeasonality(bookings: Booking[]): number {
    const currentMonth = new Date().getMonth();
    
    // تحليل الأنماط الموسمية البسيطة
    const monthlyBookings = new Array(12).fill(0);
    
    for (const booking of bookings) {
      const month = booking.start_date.getMonth();
      monthlyBookings[month]++;
    }
    
    const avgBookings = monthlyBookings.reduce((a, b) => a + b, 0) / 12;
    const currentMonthBookings = monthlyBookings[currentMonth];
    
    return currentMonthBookings > 0 ? currentMonthBookings / avgBookings : 1.0;
  }

  /**
   * تطبيق نموذج توقعات الطلب
   */
  private async applyDemandForecastModel(
    historicalBookings: Booking[],
    seasonality: number,
    days: number,
  ): Promise<DemandForecast[]> {
    const forecasts: DemandForecast[] = [];
    
    // تحليل الطلب اليومي
    const demandByDay = new Map<string, number>();
    
    for (const booking of historicalBookings) {
      const dateKey = booking.start_date.toISOString().split('T')[0];
      demandByDay.set(dateKey, (demandByDay.get(dateKey) || 0) + 1);
    }

    // إنشاء توقعات للفترة المحددة
    const today = new Date();
    for (let i = 0; i < days; i++) {
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + i);
      const dateKey = futureDate.toISOString().split('T')[0];
      
      const historicalDemand = demandByDay.get(dateKey) || 0;
      const avgDemand = Array.from(demandByDay.values()).reduce((a, b) => a + b, 0) / demandByDay.size;
      
      const predictedDemand = Math.round((avgDemand * 0.6 + historicalDemand * 0.4) * seasonality);
      
      forecasts.push({
        carId: historicalBookings[0]?.car_id || '',
        date: futureDate,
        predictedDemand,
        confidence: 0.8,
        seasonality,
      });
    }

    return forecasts;
  }

  /**
   * تحليل الطلب الحالي
   */
  private async analyzeCurrentDemand(carId: string): Promise<any> {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const recentBookings = await this.bookingRepository.find({
      where: {
        car_id: carId,
        created_at: lastMonth,
      },
    });

    return {
      totalBookings: recentBookings.length,
      avgDuration: this.calculateAverageDuration(recentBookings),
      utilizationRate: this.calculateUtilizationRate(recentBookings),
    };
  }

  /**
   * تحليل المنافسة
   */
  private async analyzeCompetition(car: Car): Promise<any> {
    const similarCars = await this.carRepository.find({
      where: {
        brand: car.brand,
        seats: car.seats,
                  status: CarStatus.AVAILABLE,
      },
    });

    const prices = similarCars.map(c => c.daily_rate);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    
    return {
      averagePrice: avgPrice,
      priceRange: {
        min: Math.min(...prices),
        max: Math.max(...prices),
      },
      competitionLevel: similarCars.length,
    };
  }

  /**
   * حساب السعر الأمثل
   */
  private calculateOptimalPrice(car: Car, demandAnalysis: any, competitionAnalysis: any): number {
    const currentPrice = car.daily_rate;
    const avgCompetitionPrice = competitionAnalysis.averagePrice;
    
    // خوارزمية بسيطة لتحسين السعر
    let optimalPrice = currentPrice;
    
    // إذا كان الطلب مرتفع والسعر أقل من المتوسط
    if (demandAnalysis.utilizationRate > 0.8 && currentPrice < avgCompetitionPrice) {
      optimalPrice = Math.min(currentPrice * 1.1, avgCompetitionPrice);
    }
    
    // إذا كان الطلب منخفض والسعر أعلى من المتوسط
    if (demandAnalysis.utilizationRate < 0.4 && currentPrice > avgCompetitionPrice) {
      optimalPrice = Math.max(currentPrice * 0.9, avgCompetitionPrice * 0.8);
    }
    
    return Math.round(optimalPrice);
  }

  /**
   * حساب الإيرادات المتوقعة
   */
  private calculateExpectedRevenue(car: Car, optimalPrice: number, demandAnalysis: any): number {
    const daysInMonth = 30;
    const expectedUtilization = demandAnalysis.utilizationRate * (optimalPrice / car.daily_rate);
    const expectedBookings = daysInMonth * expectedUtilization;
    
    return Math.round(expectedBookings * optimalPrice);
  }

  /**
   * تحليل استخدام السيارة
   */
  private async analyzeCarUsage(carId: string): Promise<any> {
    const lastThreeMonths = new Date();
    lastThreeMonths.setMonth(lastThreeMonths.getMonth() - 3);
    
    const recentBookings = await this.bookingRepository.find({
      where: {
        car_id: carId,
        created_at: lastThreeMonths,
      },
    });

    const totalDays = recentBookings.reduce((sum, booking) => {
      const duration = Math.ceil((booking.end_date.getTime() - booking.start_date.getTime()) / (1000 * 60 * 60 * 24));
      return sum + duration;
    }, 0);

    return {
      totalBookings: recentBookings.length,
      totalDays,
      avgBookingDuration: totalDays / recentBookings.length,
      lastMaintenance: this.getLastMaintenanceDate(carId),
    };
  }

  /**
   * حساب موعد الصيانة القادم
   */
  private calculateNextMaintenance(car: Car, usageAnalysis: any): Date {
    const lastMaintenance = usageAnalysis.lastMaintenance || new Date();
    const daysSinceLastMaintenance = Math.ceil((new Date().getTime() - lastMaintenance.getTime()) / (1000 * 60 * 60 * 24));
    
    // قاعدة بسيطة: صيانة كل 90 يوم أو 5000 كم
    const maintenanceInterval = 90;
    const daysUntilMaintenance = maintenanceInterval - daysSinceLastMaintenance;
    
    const nextMaintenance = new Date();
    nextMaintenance.setDate(nextMaintenance.getDate() + daysUntilMaintenance);
    
    return nextMaintenance;
  }

  /**
   * تحديد نوع الصيانة
   */
  private determineMaintenanceType(usageAnalysis: any): string {
    const totalDays = usageAnalysis.totalDays;
    
    if (totalDays > 100) return 'major';
    if (totalDays > 50) return 'routine';
    return 'inspection';
  }

  /**
   * تقدير تكلفة الصيانة
   */
  private estimateMaintenanceCost(maintenanceType: string, car: Car): number {
    const baseCost = car.daily_rate * 2;
    
    switch (maintenanceType) {
      case 'major':
        return baseCost * 3;
      case 'routine':
        return baseCost * 1.5;
      case 'inspection':
        return baseCost * 0.5;
      default:
        return baseCost;
    }
  }

  /**
   * الحصول على العامل الموسمي
   */
  private getSeasonalFactor(date: Date): number {
    const month = date.getMonth();
    
    // عوامل موسمية بسيطة
    const seasonalFactors = [
      0.8, // يناير
      0.9, // فبراير
      1.0, // مارس
      1.1, // أبريل
      1.2, // مايو
      1.3, // يونيو
      1.4, // يوليو
      1.3, // أغسطس
      1.1, // سبتمبر
      1.0, // أكتوبر
      0.9, // نوفمبر
      0.8, // ديسمبر
    ];
    
    return seasonalFactors[month];
  }

  /**
   * حساب متوسط المدة
   */
  private calculateAverageDuration(bookings: Booking[]): number {
    if (bookings.length === 0) return 0;
    
    const totalDuration = bookings.reduce((sum, booking) => {
      const duration = Math.ceil((booking.end_date.getTime() - booking.start_date.getTime()) / (1000 * 60 * 60 * 24));
      return sum + duration;
    }, 0);
    
    return totalDuration / bookings.length;
  }

  /**
   * حساب معدل الاستخدام
   */
  private calculateUtilizationRate(bookings: Booking[]): number {
    if (bookings.length === 0) return 0;
    
    const totalDays = bookings.reduce((sum, booking) => {
      const duration = Math.ceil((booking.end_date.getTime() - booking.start_date.getTime()) / (1000 * 60 * 60 * 24));
      return sum + duration;
    }, 0);
    
    const daysInMonth = 30;
    return Math.min(totalDays / daysInMonth, 1);
  }

  /**
   * الحصول على تاريخ آخر صيانة
   */
  private getLastMaintenanceDate(carId: string): Date {
    // في التطبيق الحقيقي، سيتم الحصول على هذا من جدول الصيانة
    const lastMaintenance = new Date();
    lastMaintenance.setDate(lastMaintenance.getDate() - 30);
    return lastMaintenance;
  }
}
