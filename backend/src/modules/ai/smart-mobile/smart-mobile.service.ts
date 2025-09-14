import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MobileSession, SessionStatus, DeviceType } from './entities/mobile-session.entity';
import { PushNotification, NotificationType, NotificationStatus } from './entities/push-notification.entity';
import { LocationTracking } from './entities/location-tracking.entity';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';

@Injectable()
export class SmartMobileService {
  private readonly logger = new Logger(SmartMobileService.name);

  constructor(
    @InjectRepository(MobileSession)
    private mobileSessionRepository: Repository<MobileSession>,
    @InjectRepository(PushNotification)
    private pushNotificationRepository: Repository<PushNotification>,
    @InjectRepository(LocationTracking)
    private locationTrackingRepository: Repository<LocationTracking>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  // Session Management
  async createSession(sessionData: Partial<MobileSession>): Promise<MobileSession> {
    const session = this.mobileSessionRepository.create(sessionData);
    return await this.mobileSessionRepository.save(session);
  }

  async getActiveSession(userId: string, deviceId: string): Promise<MobileSession> {
    return await this.mobileSessionRepository.findOne({
      where: { userId, deviceId, status: SessionStatus.ACTIVE },
    });
  }

  async updateSessionActivity(sessionId: string, activity: any): Promise<MobileSession> {
    await this.mobileSessionRepository.update(sessionId, {
      lastActivity: activity,
      lastActiveAt: new Date(),
    });
    return await this.mobileSessionRepository.findOne({ where: { id: sessionId } });
  }

  async deactivateSession(sessionId: string): Promise<void> {
    await this.mobileSessionRepository.update(sessionId, {
      status: SessionStatus.INACTIVE,
    });
  }

  // Push Notifications
  async createNotification(notificationData: Partial<PushNotification>): Promise<PushNotification> {
    const notification = this.pushNotificationRepository.create(notificationData);
    return await this.pushNotificationRepository.save(notification);
  }

  async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    body: string,
    data?: Record<string, any>,
  ): Promise<PushNotification> {
    try {
      // Get user's active device tokens
      const activeSessions = await this.mobileSessionRepository.find({
        where: { userId, status: SessionStatus.ACTIVE },
      });

      const notifications = [];
      for (const session of activeSessions) {
        const notification = await this.createNotification({
          userId,
          deviceToken: session.deviceToken,
          type,
          title,
          body,
          data,
          status: NotificationStatus.PENDING,
        });
        notifications.push(notification);
      }

      // Simulate sending notification (in real implementation, use FCM or similar)
      await this.simulateSendNotifications(notifications);

      return notifications[0]; // Return first notification for simplicity
    } catch (error) {
      this.logger.error('Failed to send notification', error);
      throw error;
    }
  }

  async sendBookingConfirmation(userId: string, bookingId: string): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['car'],
    });

    if (booking) {
      await this.sendNotification(
        userId,
        NotificationType.BOOKING_CONFIRMATION,
        'تأكيد الحجز',
        `تم تأكيد حجزك للسيارة ${booking.car.brand} ${booking.car.model}`,
        { bookingId, carId: booking.car_id },
      );
    }
  }

  async sendBookingReminder(userId: string, bookingId: string): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['car'],
    });

    if (booking) {
      await this.sendNotification(
        userId,
        NotificationType.BOOKING_REMINDER,
        'تذكير بالحجز',
        `تذكر أن لديك حجز غداً للسيارة ${booking.car.brand} ${booking.car.model}`,
        { bookingId, carId: booking.car_id },
      );
    }
  }

  async sendPromotionalNotification(userId: string, promotion: any): Promise<void> {
    await this.sendNotification(
      userId,
      NotificationType.PROMOTION,
      promotion.title,
      promotion.message,
      { promotionId: promotion.id, discount: promotion.discount },
    );
  }

  // Location Tracking
  async updateUserLocation(
    userId: string,
    latitude: number,
    longitude: number,
    accuracy?: number,
  ): Promise<LocationTracking> {
    // Deactivate previous active location
    await this.locationTrackingRepository.update(
      { userId, isActive: true },
      { isActive: false },
    );

    // Create new location tracking
    const locationTracking = this.locationTrackingRepository.create({
      userId,
      latitude,
      longitude,
      accuracy,
      isActive: true,
    });

    return await this.locationTrackingRepository.save(locationTracking);
  }

  async getUserLocation(userId: string): Promise<LocationTracking> {
    return await this.locationTrackingRepository.findOne({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getNearbyCars(userId: string, radius: number = 10): Promise<Car[]> {
    const userLocation = await this.getUserLocation(userId);
    
    if (!userLocation) {
      return [];
    }

    // Simple distance calculation (in real implementation, use proper geospatial queries)
    const availableCars = await this.carRepository.find({
      where: { isAvailable: true },
    });

    const nearbyCars = availableCars.filter(car => {
      if (car.location_lat && car.location_lng) {
        const distance = this.calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          car.location_lat,
          car.location_lng,
        );
        return distance <= radius;
      }
      return false;
    });

    return nearbyCars;
  }

  // Smart Recommendations for Mobile
  async getMobileRecommendations(userId: string, limit: number = 5): Promise<any[]> {
    try {
      const userLocation = await this.getUserLocation(userId);
      const userBookings = await this.bookingRepository.find({
        where: { user_id: userId },
        relations: ['car'],
        order: { created_at: 'DESC' },
        take: 10,
      });

      // Get nearby cars
      const nearbyCars = userLocation 
        ? await this.getNearbyCars(userId, 15)
        : await this.carRepository.find({ where: { isAvailable: true }, take: 20 });

      // Simple recommendation logic based on user preferences and location
      const recommendations = this.generateMobileRecommendations(
        nearbyCars,
        userBookings,
        userLocation,
        limit,
      );

      return recommendations;
    } catch (error) {
      this.logger.error('Failed to get mobile recommendations', error);
      return [];
    }
  }

  // Mobile Analytics
  async trackUserActivity(userId: string, activity: any): Promise<void> {
    try {
      const session = await this.getActiveSession(userId, activity.deviceId);
      if (session) {
        await this.updateSessionActivity(session.id, activity);
      }
    } catch (error) {
      this.logger.error('Failed to track user activity', error);
    }
  }

  async getMobileAnalytics(userId: string): Promise<any> {
    try {
      const sessions = await this.mobileSessionRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
      });

      const notifications = await this.pushNotificationRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: 50,
      });

      const locationHistory = await this.locationTrackingRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: 100,
      });

      return {
        totalSessions: sessions.length,
        activeSessions: sessions.filter(s => s.status === SessionStatus.ACTIVE).length,
        totalNotifications: notifications.length,
        readNotifications: notifications.filter(n => n.status === NotificationStatus.READ).length,
        locationPoints: locationHistory.length,
        lastActivity: sessions[0]?.lastActiveAt,
        deviceTypes: [...new Set(sessions.map(s => s.deviceType))],
      };
    } catch (error) {
      this.logger.error('Failed to get mobile analytics', error);
      return {};
    }
  }

  // Helper methods
  private async simulateSendNotifications(notifications: PushNotification[]): Promise<void> {
    for (const notification of notifications) {
      // Simulate sending delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Update notification status
      await this.pushNotificationRepository.update(notification.id, {
        status: NotificationStatus.SENT,
        sentAt: new Date(),
      });
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private generateMobileRecommendations(
    cars: Car[],
    userBookings: Booking[],
    userLocation: LocationTracking | null,
    limit: number,
  ): any[] {
    // Extract user preferences from booking history
    const userPreferences = this.extractUserPreferences(userBookings);
    
    // Score cars based on preferences and location
    const scoredCars = cars.map(car => {
      let score = 0;
      
      // Type preference score
      if (userPreferences.preferredTypes.includes(car.fuel_type)) {
        score += 0.3;
      }
      
      // Price preference score
      const avgPrice = userPreferences.preferredPriceRange.average;
      const priceDiff = Math.abs(car.daily_rate - avgPrice) / avgPrice;
      score += Math.max(0, 0.3 - priceDiff);
      
      // Rating score
      score += (car.averageRating || 0) * 0.2;
      
      // Location score (if user location available)
      if (userLocation && car.location_lat && car.location_lng) {
        const distance = this.calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          car.location_lat,
          car.location_lng,
        );
        score += Math.max(0, 0.2 - (distance / 50)); // Closer cars get higher score
      }
      
      return { ...car, score };
    });

    // Return top scored cars
    return scoredCars
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private extractUserPreferences(bookings: Booking[]): any {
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

  private getMostFrequent(array: any[]): any[] {
    const frequency: Record<string, number> = {};
    array.forEach(item => {
      frequency[item] = (frequency[item] || 0) + 1;
    });
    
    const maxFreq = Math.max(...Object.values(frequency));
    return Object.keys(frequency).filter(key => frequency[key] === maxFreq);
  }

  async getUserSessions(userId: string): Promise<MobileSession[]> {
    return await this.mobileSessionRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getUserNotifications(userId: string): Promise<PushNotification[]> {
    return await this.pushNotificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }
}
