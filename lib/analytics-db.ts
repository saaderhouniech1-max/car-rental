/**
 * Advanced Analytics and Business Intelligence System
 */

export interface AnalyticsData {
  id: string;
  eventType: 'PAGE_VIEW' | 'CLICK' | 'SEARCH' | 'BOOKING' | 'PAYMENT' | 'ERROR' | 'CONVERSION';
  userId?: string;
  sessionId: string;
  timestamp: string;
  properties: Record<string, any>;
  metadata: {
    device?: 'mobile' | 'tablet' | 'desktop';
    browser?: string;
    location?: { country?: string; city?: string };
  };
  value?: number;
}

export interface BusinessMetrics {
  totalRevenue: number;
  monthlyRecurringRevenue: number;
  averageOrderValue: number;
  revenueGrowthRate: number;
  totalUsers: number;
  activeUsers: { daily: number; weekly: number; monthly: number };
  newUsers: number;
  userRetentionRate: number;
  churnRate: number;
  totalBookings: number;
  conversionRate: number;
  averageBookingValue: number;
  bookingCompletionRate: number;
  cancellationRate: number;
  pageLoadTime: number;
  bounceRate: number;
  sessionDuration: number;
  pagesPerSession: number;
  utilization: number;
  popularCarTypes: { type: string; bookings: number }[];
  averageRentalDuration: number;
  fleetSize: number;
}

export interface UserSegment {
  id: string;
  name: string;
  description: string;
  criteria: {
    demographic?: { ageRange?: [number, number]; location?: string[] };
    behavioral?: { 
      bookingFrequency?: 'low' | 'medium' | 'high';
      averageSpending?: [number, number];
      preferredCarTypes?: string[];
      loyaltyLevel?: 'new' | 'regular' | 'vip';
    };
  };
  userCount: number;
  conversionRate: number;
  averageValue: number;
  lastUpdated: string;
}

export interface PredictiveModel {
  id: string;
  name: string;
  type: 'CHURN' | 'LTV' | 'DEMAND' | 'PRICING' | 'RECOMMENDATION';
  description: string;
  accuracy: number;
  lastTrained: string;
  features: string[];
  predictions: {
    userId?: string;
    carId?: string;
    prediction: number;
    confidence: number;
    factors: { factor: string; impact: number }[];
    createdAt: string;
  }[];
}

// In-memory analytics database
class AnalyticsDatabase {
  private events: Map<string, AnalyticsData> = new Map();
  private segments: Map<string, UserSegment> = new Map();
  private models: Map<string, PredictiveModel> = new Map();
  private initialized = false;

  constructor() {}

  private async ensureInitialized() {
    if (this.initialized) return;
    await this.initializeDefaultData();
    this.initialized = true;
  }

  private async initializeDefaultData() {
    // Sample events
    const sampleEvents: AnalyticsData[] = [
      {
        id: 'event-1',
        eventType: 'BOOKING',
        userId: 'user-1',
        sessionId: 'sess-abc123',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        properties: { carId: 'car-2', bookingId: 'booking-1', totalAmount: 660 },
        metadata: { device: 'desktop', browser: 'Chrome' },
        value: 660
      },
      {
        id: 'event-2',
        eventType: 'PAYMENT',
        userId: 'user-1',
        sessionId: 'sess-abc123',
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        properties: { paymentId: 'payment-1', amount: 660, status: 'COMPLETED' },
        metadata: { device: 'desktop' },
        value: 660
      }
    ];

    sampleEvents.forEach(event => this.events.set(event.id, event));

    // Sample segments
    const sampleSegments: UserSegment[] = [
      {
        id: 'segment-1',
        name: 'Luxury Car Enthusiasts',
        description: 'Users who frequently book premium vehicles',
        criteria: {
          behavioral: {
            bookingFrequency: 'high',
            averageSpending: [300, 1000],
            preferredCarTypes: ['Luxury', 'Sports'],
            loyaltyLevel: 'vip'
          }
        },
        userCount: 245,
        conversionRate: 0.78,
        averageValue: 485,
        lastUpdated: new Date().toISOString()
      }
    ];

    sampleSegments.forEach(segment => this.segments.set(segment.id, segment));

    // Sample models
    const sampleModels: PredictiveModel[] = [
      {
        id: 'model-1',
        name: 'Customer Churn Prediction',
        type: 'CHURN',
        description: 'Predicts likelihood of customer churn',
        accuracy: 0.87,
        lastTrained: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        features: ['booking_frequency', 'last_booking_date', 'support_tickets'],
        predictions: [{
          userId: 'user-123',
          prediction: 0.75,
          confidence: 0.89,
          factors: [
            { factor: 'No booking in 90 days', impact: 0.4 },
            { factor: 'Multiple support tickets', impact: 0.25 }
          ],
          createdAt: new Date().toISOString()
        }]
      }
    ];

    sampleModels.forEach(model => this.models.set(model.id, model));
  }

  async trackEvent(eventData: Omit<AnalyticsData, 'id'>): Promise<AnalyticsData> {
    await this.ensureInitialized();
    const id = `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const event: AnalyticsData = { ...eventData, id };
    this.events.set(id, event);
    return event;
  }

  async getEvents(filters: {
    eventType?: string[];
    userId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }): Promise<AnalyticsData[]> {
    await this.ensureInitialized();
    let events = Array.from(this.events.values());

    if (filters.eventType) {
      events = events.filter(e => filters.eventType!.includes(e.eventType));
    }
    if (filters.userId) {
      events = events.filter(e => e.userId === filters.userId);
    }
    if (filters.startDate) {
      events = events.filter(e => new Date(e.timestamp) >= new Date(filters.startDate!));
    }
    if (filters.endDate) {
      events = events.filter(e => new Date(e.timestamp) <= new Date(filters.endDate!));
    }

    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    if (filters.offset || filters.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || events.length;
      events = events.slice(offset, offset + limit);
    }

    return events;
  }

  async getBusinessMetrics(startDate?: string, endDate?: string): Promise<BusinessMetrics> {
    await this.ensureInitialized();
    const events = await this.getEvents({ startDate, endDate });

    const totalRevenue = events
      .filter(e => e.eventType === 'PAYMENT' && e.properties?.status === 'COMPLETED')
      .reduce((sum, e) => sum + (e.value || 0), 0);

    const bookingEvents = events.filter(e => e.eventType === 'BOOKING');
    const totalBookings = bookingEvents.length;
    const pageViewEvents = events.filter(e => e.eventType === 'PAGE_VIEW');
    const uniqueUsers = new Set(events.filter(e => e.userId).map(e => e.userId)).size;
    const conversionRate = pageViewEvents.length > 0 ? (totalBookings / pageViewEvents.length) : 0;

    return {
      totalRevenue,
      monthlyRecurringRevenue: totalRevenue * 0.7,
      averageOrderValue: totalBookings > 0 ? totalRevenue / totalBookings : 0,
      revenueGrowthRate: 0.15,
      totalUsers: uniqueUsers,
      activeUsers: {
        daily: Math.floor(uniqueUsers * 0.3),
        weekly: Math.floor(uniqueUsers * 0.6),
        monthly: uniqueUsers
      },
      newUsers: Math.floor(uniqueUsers * 0.25),
      userRetentionRate: 0.68,
      churnRate: 0.05,
      totalBookings,
      conversionRate,
      averageBookingValue: totalBookings > 0 ? totalRevenue / totalBookings : 0,
      bookingCompletionRate: 0.92,
      cancellationRate: 0.08,
      pageLoadTime: 1.2,
      bounceRate: 0.35,
      sessionDuration: 285,
      pagesPerSession: 4.2,
      utilization: 0.72,
      popularCarTypes: [
        { type: 'SUV', bookings: Math.floor(totalBookings * 0.35) },
        { type: 'Sedan', bookings: Math.floor(totalBookings * 0.25) },
        { type: 'Electric', bookings: Math.floor(totalBookings * 0.20) },
        { type: 'Luxury', bookings: Math.floor(totalBookings * 0.20) }
      ],
      averageRentalDuration: 2.8,
      fleetSize: 150
    };
  }

  async getUserSegments(): Promise<UserSegment[]> {
    await this.ensureInitialized();
    return Array.from(this.segments.values()).sort((a, b) => b.userCount - a.userCount);
  }

  async getPredictiveModels(): Promise<PredictiveModel[]> {
    await this.ensureInitialized();
    return Array.from(this.models.values()).sort((a, b) => b.accuracy - a.accuracy);
  }

  async getUserPredictions(userId: string, modelType?: PredictiveModel['type']): Promise<PredictiveModel['predictions']> {
    await this.ensureInitialized();
    const models = Array.from(this.models.values());
    const filteredModels = modelType ? models.filter(m => m.type === modelType) : models;
    const predictions: PredictiveModel['predictions'] = [];
    
    filteredModels.forEach(model => {
      const userPredictions = model.predictions.filter(p => p.userId === userId);
      predictions.push(...userPredictions);
    });

    return predictions.sort((a, b) => b.confidence - a.confidence);
  }

  async getAdvancedAnalytics(type: 'revenue' | 'user_behavior' | 'conversion'): Promise<any> {
    await this.ensureInitialized();
    const events = await this.getEvents({});
    
    switch (type) {
      case 'revenue':
        return this.calculateRevenueAnalytics(events);
      case 'user_behavior':
        return this.calculateUserBehaviorAnalytics(events);
      case 'conversion':
        return this.calculateConversionAnalytics(events);
      default:
        throw new Error('Invalid analytics type');
    }
  }

  private calculateRevenueAnalytics(events: AnalyticsData[]) {
    const revenueEvents = events.filter(e => e.eventType === 'PAYMENT' && e.value);
    
    const monthlyRevenue = revenueEvents.reduce((acc, event) => {
      const month = new Date(event.timestamp).toISOString().slice(0, 7);
      acc[month] = (acc[month] || 0) + (event.value || 0);
      return acc;
    }, {} as Record<string, number>);

    return {
      monthlyRevenue: Object.entries(monthlyRevenue).map(([month, revenue]) => ({ month, revenue })),
      totalRevenue: revenueEvents.reduce((sum, e) => sum + (e.value || 0), 0),
      averageTransactionValue: revenueEvents.length > 0 
        ? revenueEvents.reduce((sum, e) => sum + (e.value || 0), 0) / revenueEvents.length 
        : 0
    };
  }

  private calculateUserBehaviorAnalytics(events: AnalyticsData[]) {
    const deviceBreakdown = events.reduce((acc, event) => {
      const device = event.metadata.device || 'unknown';
      acc[device] = (acc[device] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      deviceBreakdown: Object.entries(deviceBreakdown).map(([device, count]) => ({ device, count })),
      totalEvents: events.length
    };
  }

  private calculateConversionAnalytics(events: AnalyticsData[]) {
    const pageViews = events.filter(e => e.eventType === 'PAGE_VIEW').length;
    const bookings = events.filter(e => e.eventType === 'BOOKING').length;
    const payments = events.filter(e => e.eventType === 'PAYMENT').length;

    return {
      overallConversionRate: pageViews > 0 ? (bookings / pageViews) : 0,
      paymentConversionRate: bookings > 0 ? (payments / bookings) : 0,
      funnelSteps: [
        { step: 'Page Views', count: pageViews, rate: 1.0 },
        { step: 'Bookings', count: bookings, rate: pageViews > 0 ? bookings / pageViews : 0 },
        { step: 'Payments', count: payments, rate: bookings > 0 ? payments / bookings : 0 }
      ]
    };
  }
}

export const analyticsDb = new AnalyticsDatabase();