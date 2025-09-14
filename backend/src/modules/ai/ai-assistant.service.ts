import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Car, CarStatus } from '../../entities/car.entity';
import { Booking } from '../../entities/booking.entity';

export interface AIQuery {
  text: string;
  userId?: string;
  context?: any;
}

export interface AIResponse {
  text: string;
  type: 'text' | 'recommendation' | 'booking' | 'help';
  data?: any;
  confidence: number;
}

export interface TripPlan {
  route: string[];
  estimatedCost: number;
  recommendations: string[];
  duration: number;
}

export interface IntentAnalysis {
  intent: string;
  confidence: number;
  entities: any[];
}

@Injectable()
export class AIAssistantService {
  constructor(
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  /**
   * معالجة استعلام المستخدم
   */
  async processQuery(query: AIQuery): Promise<AIResponse> {
    // تحليل النية من النص
    const intent = await this.analyzeIntent(query.text);
    
    // تحديد نوع الطلب
    const requestType = await this.classifyRequest(intent);
    
    // معالجة الطلب
    const response = await this.handleRequest(requestType, query);
    
    return response;
  }

  /**
   * تخطيط رحلة ذكي
   */
  async planTrip(destination: string, dates: { start: Date; end: Date }): Promise<TripPlan> {
    // تحليل الوجهة
    const destinationAnalysis = await this.analyzeDestination(destination);
    
    // تخطيط المسار
    const route = await this.planRoute(destinationAnalysis);
    
    // حساب التكلفة
    const cost = await this.calculateCost(route, dates);
    
    // إنشاء التوصيات
    const recommendations = await this.generateRecommendations(destination, dates);
    
    return {
      route,
      estimatedCost: cost,
      recommendations,
      duration: this.calculateDuration(dates),
    };
  }

  /**
   * تحليل نية المستخدم
   */
  private async analyzeIntent(text: string): Promise<IntentAnalysis> {
    const lowerText = text.toLowerCase();
    
    // تحليل بسيط للنية - يمكن تطويره لاحقاً
    if (lowerText.includes('سيارة') || lowerText.includes('car')) {
      return {
        intent: 'car_search',
        confidence: 0.8,
        entities: this.extractEntities(text),
      };
    }
    
    if (lowerText.includes('حجز') || lowerText.includes('book')) {
      return {
        intent: 'booking',
        confidence: 0.9,
        entities: this.extractEntities(text),
      };
    }
    
    if (lowerText.includes('سعر') || lowerText.includes('price')) {
      return {
        intent: 'price_inquiry',
        confidence: 0.7,
        entities: this.extractEntities(text),
      };
    }
    
    if (lowerText.includes('مساعدة') || lowerText.includes('help')) {
      return {
        intent: 'help',
        confidence: 0.6,
        entities: [],
      };
    }
    
    return {
      intent: 'general',
      confidence: 0.3,
      entities: [],
    };
  }

  /**
   * تصنيف الطلب
   */
  private async classifyRequest(intent: IntentAnalysis): Promise<string> {
    return intent.intent;
  }

  /**
   * معالجة الطلب
   */
  private async handleRequest(requestType: string, query: AIQuery): Promise<AIResponse> {
    switch (requestType) {
      case 'car_search':
        return this.handleCarSearch(query);
      
      case 'booking':
        return this.handleBooking(query);
      
      case 'price_inquiry':
        return this.handlePriceInquiry(query);
      
      case 'help':
        return this.handleHelp(query);
      
      default:
        return this.handleGeneralQuery(query);
    }
  }

  /**
   * معالجة البحث عن السيارات
   */
  private async handleCarSearch(query: AIQuery): Promise<AIResponse> {
    const entities = this.extractEntities(query.text);
    const cars = await this.carRepository.find({
      where: { status: CarStatus.AVAILABLE },
    });

    let filteredCars = cars;

    // تصفية حسب العلامة التجارية
    if (entities.brand) {
      filteredCars = filteredCars.filter(car => 
        car.brand.toLowerCase().includes(entities.brand.toLowerCase())
      );
    }

    // تصفية حسب عدد المقاعد
    if (entities.passengers) {
      filteredCars = filteredCars.filter(car => car.seats >= entities.passengers);
    }

    if (filteredCars.length === 0) {
      return {
        text: 'عذراً، لا توجد سيارات متاحة تناسب متطلباتك. هل تريد البحث بمعايير أخرى؟',
        type: 'text',
        confidence: 0.8,
      };
    }

    const topCars = filteredCars.slice(0, 3);
    const carList = topCars.map(car => 
      `${car.brand} ${car.model} - ${car.daily_rate} ريال/يوم`
    ).join('\n');

    return {
      text: `وجدت ${filteredCars.length} سيارة تناسب متطلباتك:\n\n${carList}\n\nهل تريد حجز إحدى هذه السيارات؟`,
      type: 'recommendation',
      data: { cars: topCars },
      confidence: 0.9,
    };
  }

  /**
   * معالجة الحجز
   */
  private async handleBooking(query: AIQuery): Promise<AIResponse> {
    return {
      text: 'ممتاز! لمساعدتك في الحجز، أحتاج إلى بعض المعلومات:\n\n1. متى تريد استلام السيارة؟\n2. متى تريد إرجاعها؟\n3. من أين تريد استلام السيارة؟',
      type: 'booking',
      confidence: 0.8,
    };
  }

  /**
   * معالجة استفسار السعر
   */
  private async handlePriceInquiry(query: AIQuery): Promise<AIResponse> {
    const entities = this.extractEntities(query.text);
    
    if (entities.brand && entities.model) {
      const car = await this.carRepository.findOne({
        where: { 
          brand: entities.brand,
          model: entities.model,
          status: CarStatus.AVAILABLE
        },
      });

      if (car) {
        return {
          text: `سعر ${car.brand} ${car.model} هو ${car.daily_rate} ريال في اليوم. هل تريد حجزها؟`,
          type: 'text',
          confidence: 0.9,
        };
      }
    }

    return {
      text: 'يمكنني مساعدتك في معرفة أسعار السيارات. ما هي السيارة التي تريد معرفة سعرها؟',
      type: 'text',
      confidence: 0.7,
    };
  }

  /**
   * معالجة طلب المساعدة
   */
  private async handleHelp(query: AIQuery): Promise<AIResponse> {
    return {
      text: `مرحباً! أنا المساعد الذكي لمنصة Nas Laan. يمكنني مساعدتك في:\n\n` +
            `🚗 البحث عن السيارات\n` +
            `📅 حجز السيارات\n` +
            `💰 معرفة الأسعار\n` +
            `🗺️ تخطيط الرحلات\n\n` +
            `ما الذي تريد مساعدة فيه؟`,
      type: 'help',
      confidence: 0.9,
    };
  }

  /**
   * معالجة الاستعلامات العامة
   */
  private async handleGeneralQuery(query: AIQuery): Promise<AIResponse> {
    return {
      text: 'أفهم أنك تريد مساعدة. يمكنني مساعدتك في البحث عن السيارات، الحجز، معرفة الأسعار، أو تخطيط الرحلات. ما الذي تريد القيام به؟',
      type: 'text',
      confidence: 0.5,
    };
  }

  /**
   * استخراج الكيانات من النص
   */
  private extractEntities(text: string): any {
    const entities: any = {};
    const lowerText = text.toLowerCase();

    // استخراج العلامة التجارية
    const brands = ['toyota', 'honda', 'bmw', 'mercedes', 'nissan'];
    for (const brand of brands) {
      if (lowerText.includes(brand)) {
        entities.brand = brand;
        break;
      }
    }

    // استخراج عدد الركاب
    const passengerMatch = text.match(/(\d+)\s*(شخص|ركاب|مقاعد)/);
    if (passengerMatch) {
      entities.passengers = parseInt(passengerMatch[1]);
    }

    // استخراج المدة
    const durationMatch = text.match(/(\d+)\s*(يوم|أيام|ساعة|ساعات)/);
    if (durationMatch) {
      entities.duration = parseInt(durationMatch[1]);
      entities.durationUnit = durationMatch[2];
    }

    return entities;
  }

  /**
   * تحليل الوجهة
   */
  private async analyzeDestination(destination: string): Promise<any> {
    // تحليل بسيط للوجهة
    return {
      name: destination,
      type: this.getDestinationType(destination),
      estimatedDistance: this.estimateDistance(destination),
    };
  }

  /**
   * تخطيط المسار
   */
  private async planRoute(destinationAnalysis: any): Promise<string[]> {
    const route = ['نقطة البداية'];
    
    // إضافة نقاط توقف محتملة
    if (destinationAnalysis.estimatedDistance > 100) {
      route.push('محطة وقود');
      route.push('استراحة');
    }
    
    route.push(destinationAnalysis.name);
    
    return route;
  }

  /**
   * حساب التكلفة
   */
  private async calculateCost(route: string[], dates: { start: Date; end: Date }): Promise<number> {
    const days = this.calculateDuration(dates);
    const avgDailyRate = 200; // متوسط السعر اليومي
    return days * avgDailyRate;
  }

  /**
   * إنشاء التوصيات
   */
  private async generateRecommendations(destination: string, dates: { start: Date; end: Date }): Promise<string[]> {
    const recommendations = [];
    
    recommendations.push('احجز مبكراً للحصول على أفضل الأسعار');
    recommendations.push('تأكد من وجود رخصة قيادة سارية');
    recommendations.push('احتفظ بنسخة من عقد الحجز');
    
    if (this.calculateDuration(dates) > 3) {
      recommendations.push('فكر في تأمين إضافي للرحلات الطويلة');
    }
    
    return recommendations;
  }

  /**
   * حساب المدة
   */
  private calculateDuration(dates: { start: Date; end: Date }): number {
    const diffTime = Math.abs(dates.end.getTime() - dates.start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * تحديد نوع الوجهة
   */
  private getDestinationType(destination: string): string {
    const lowerDest = destination.toLowerCase();
    
    if (lowerDest.includes('مطار') || lowerDest.includes('airport')) {
      return 'airport';
    }
    
    if (lowerDest.includes('فندق') || lowerDest.includes('hotel')) {
      return 'hotel';
    }
    
    if (lowerDest.includes('مركز تجاري') || lowerDest.includes('mall')) {
      return 'shopping';
    }
    
    return 'general';
  }

  /**
   * تقدير المسافة
   */
  private estimateDistance(destination: string): number {
    // تقدير بسيط للمسافة
    const lowerDest = destination.toLowerCase();
    
    if (lowerDest.includes('مطار') || lowerDest.includes('airport')) {
      return 50;
    }
    
    if (lowerDest.includes('فندق') || lowerDest.includes('hotel')) {
      return 20;
    }
    
    return 30; // مسافة افتراضية
  }
}
