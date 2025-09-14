/**
 * Notification Database Model and Management System
 * Provides comprehensive notification functionality with real-time alerts
 */

export interface Notification {
  id: string;
  userId: string;
  type: 'BOOKING' | 'PAYMENT' | 'SYSTEM' | 'PROMOTION' | 'REMINDER' | 'REVIEW' | 'SECURITY';
  category: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'URGENT';
  title: string;
  message: string;
  data?: Record<string, any>; // Additional context data
  isRead: boolean;
  isEmailSent: boolean;
  isPushSent: boolean;
  actionUrl?: string;
  actionText?: string;
  expiresAt?: string;
  createdAt: string;
  readAt?: string;
  emailSentAt?: string;
  pushSentAt?: string;
}

export interface NotificationTemplate {
  id: string;
  type: string;
  category: string;
  title: string;
  messageTemplate: string;
  emailTemplate?: string;
  pushTemplate?: string;
  isActive: boolean;
  variables: string[]; // Template variables like {userName}, {bookingId}
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreference {
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  categories: {
    booking: boolean;
    payment: boolean;
    system: boolean;
    promotion: boolean;
    reminder: boolean;
    review: boolean;
    security: boolean;
  };
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:MM format
    endTime: string; // HH:MM format
    timezone: string;
  };
  frequency: 'IMMEDIATE' | 'HOURLY' | 'DAILY' | 'WEEKLY';
  updatedAt: string;
}

export interface NotificationStats {
  totalSent: number;
  totalRead: number;
  readRate: number;
  emailsSent: number;
  emailDeliveryRate: number;
  pushsSent: number;
  pushDeliveryRate: number;
  byType: Record<string, { sent: number; read: number; readRate: number }>;
  byCategory: Record<string, { sent: number; read: number; readRate: number }>;
  recentTrends: {
    period: string;
    sent: number;
    read: number;
    readRate: number;
  }[];
}

// In-memory database for demo purposes
class NotificationDatabase {
  private notifications: Map<string, Notification> = new Map();
  private templates: Map<string, NotificationTemplate> = new Map();
  private preferences: Map<string, NotificationPreference> = new Map();
  private initialized = false;

  constructor() {
    // Initialize without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultData();
    this.initialized = true;
  }

  private async initializeDefaultData() {
    // Initialize default notification templates
    const defaultTemplates: NotificationTemplate[] = [
      {
        id: 'booking_confirmed',
        type: 'BOOKING',
        category: 'SUCCESS',
        title: 'Booking Confirmed',
        messageTemplate: 'Your booking for {carBrand} {carModel} has been confirmed for {startDate}.',
        emailTemplate: 'Dear {userName},\n\nYour booking has been confirmed!\n\nCar: {carBrand} {carModel}\nDates: {startDate} to {endDate}\nPickup: {pickupLocation}\n\nBooking ID: {bookingId}',
        pushTemplate: 'Booking confirmed for {carBrand} {carModel} on {startDate}',
        isActive: true,
        variables: ['userName', 'carBrand', 'carModel', 'startDate', 'endDate', 'pickupLocation', 'bookingId'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'payment_successful',
        type: 'PAYMENT',
        category: 'SUCCESS',
        title: 'Payment Successful',
        messageTemplate: 'Your payment of ${amount} has been processed successfully.',
        emailTemplate: 'Dear {userName},\n\nYour payment has been processed successfully.\n\nAmount: ${amount}\nPayment Method: {paymentMethod}\nTransaction ID: {transactionId}',
        pushTemplate: 'Payment of ${amount} processed successfully',
        isActive: true,
        variables: ['userName', 'amount', 'paymentMethod', 'transactionId'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'booking_reminder',
        type: 'REMINDER',
        category: 'INFO',
        title: 'Upcoming Booking Reminder',
        messageTemplate: 'Your booking for {carBrand} {carModel} starts tomorrow at {pickupTime}.',
        emailTemplate: 'Dear {userName},\n\nThis is a reminder about your upcoming booking.\n\nCar: {carBrand} {carModel}\nPickup: {pickupLocation} at {pickupTime}\nDate: {startDate}',
        pushTemplate: 'Reminder: {carBrand} {carModel} pickup tomorrow at {pickupTime}',
        isActive: true,
        variables: ['userName', 'carBrand', 'carModel', 'pickupLocation', 'pickupTime', 'startDate'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'system_maintenance',
        type: 'SYSTEM',
        category: 'WARNING',
        title: 'Scheduled Maintenance',
        messageTemplate: 'System maintenance scheduled for {maintenanceDate} from {startTime} to {endTime}.',
        emailTemplate: 'Dear {userName},\n\nWe will be performing scheduled maintenance.\n\nDate: {maintenanceDate}\nTime: {startTime} to {endTime}\n\nServices may be temporarily unavailable.',
        pushTemplate: 'Maintenance scheduled for {maintenanceDate}',
        isActive: true,
        variables: ['userName', 'maintenanceDate', 'startTime', 'endTime'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    defaultTemplates.forEach(template => {
      this.templates.set(template.id, template);
    });

    // Initialize sample notifications
    const sampleNotifications: Notification[] = [
      {
        id: 'notif-1',
        userId: 'user-1',
        type: 'BOOKING',
        category: 'SUCCESS',
        title: 'Booking Confirmed',
        message: 'Your booking for BMW X5 has been confirmed for Dec 25, 2024.',
        data: { bookingId: 'booking-1', carId: 'car-2' },
        isRead: false,
        isEmailSent: true,
        isPushSent: true,
        actionUrl: '/bookings/booking-1',
        actionText: 'View Booking',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        emailSentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        pushSentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'notif-2',
        userId: 'user-1',
        type: 'PAYMENT',
        category: 'SUCCESS',
        title: 'Payment Successful',
        message: 'Your payment of $356 has been processed successfully.',
        data: { paymentId: 'payment-1', amount: 356 },
        isRead: true,
        isEmailSent: true,
        isPushSent: true,
        actionUrl: '/payments/payment-1',
        actionText: 'View Receipt',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        readAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
        emailSentAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        pushSentAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'notif-3',
        userId: 'admin-1',
        type: 'SYSTEM',
        category: 'WARNING',
        title: 'High Server Load',
        message: 'Server CPU usage is at 85%. Consider scaling resources.',
        data: { cpuUsage: 85, memoryUsage: 72 },
        isRead: false,
        isEmailSent: true,
        isPushSent: false,
        actionUrl: '/admin/system/monitor',
        actionText: 'View Monitoring',
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
        emailSentAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
      }
    ];

    sampleNotifications.forEach(notification => {
      this.notifications.set(notification.id, notification);
    });

    // Initialize default preferences
    const defaultPreference: NotificationPreference = {
      userId: 'user-1',
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      categories: {
        booking: true,
        payment: true,
        system: true,
        promotion: true,
        reminder: true,
        review: true,
        security: true
      },
      quietHours: {
        enabled: true,
        startTime: '22:00',
        endTime: '08:00',
        timezone: 'UTC'
      },
      frequency: 'IMMEDIATE',
      updatedAt: new Date().toISOString()
    };

    this.preferences.set('user-1', defaultPreference);
  }

  // Notification CRUD operations
  async createNotification(notificationData: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
    await this.ensureInitialized();
    const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const notification: Notification = {
      ...notificationData,
      id,
      createdAt: new Date().toISOString(),
    };

    this.notifications.set(id, notification);
    
    // Auto-send based on preferences
    this.processSending(notification);
    
    return notification;
  }

  async getUserNotifications(userId: string, filters?: {
    type?: string[];
    category?: string[];
    isRead?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Notification[]> {
    await this.ensureInitialized();
    let notifications = Array.from(this.notifications.values())
      .filter(n => n.userId === userId);

    if (filters) {
      if (filters.type) {
        notifications = notifications.filter(n => filters.type!.includes(n.type));
      }
      if (filters.category) {
        notifications = notifications.filter(n => filters.category!.includes(n.category));
      }
      if (filters.isRead !== undefined) {
        notifications = notifications.filter(n => n.isRead === filters.isRead);
      }
    }

    // Sort by creation date (newest first)
    notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Apply pagination
    if (filters?.offset || filters?.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || notifications.length;
      notifications = notifications.slice(offset, offset + limit);
    }

    return notifications;
  }

  async getNotificationById(id: string): Promise<Notification | null> {
    await this.ensureInitialized();
    return this.notifications.get(id) || null;
  }

  async markAsRead(id: string): Promise<boolean> {
    const notification = this.notifications.get(id);
    if (!notification) return false;

    notification.isRead = true;
    notification.readAt = new Date().toISOString();
    this.notifications.set(id, notification);
    return true;
  }

  async markAllAsRead(userId: string): Promise<number> {
    await this.ensureInitialized();
    let markedCount = 0;
    
    for (const [id, notification] of this.notifications) {
      if (notification.userId === userId && !notification.isRead) {
        notification.isRead = true;
        notification.readAt = new Date().toISOString();
        this.notifications.set(id, notification);
        markedCount++;
      }
    }
    
    return markedCount;
  }

  async deleteNotification(id: string): Promise<boolean> {
    return this.notifications.delete(id);
  }

  async getUnreadCount(userId: string): Promise<number> {
    await this.ensureInitialized();
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId && !n.isRead).length;
  }

  // Template management
  async createNotificationFromTemplate(
    templateId: string, 
    userId: string, 
    variables: Record<string, any>
  ): Promise<Notification> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    let message = template.messageTemplate;
    template.variables.forEach(variable => {
      const value = variables[variable] || `{${variable}}`;
      message = message.replace(new RegExp(`{${variable}}`, 'g'), value);
    });

    return this.createNotification({
      userId,
      type: template.type as any,
      category: template.category as any,
      title: template.title,
      message,
      data: variables,
      isRead: false,
      isEmailSent: false,
      isPushSent: false
    });
  }

  // Preference management
  async getUserPreferences(userId: string): Promise<NotificationPreference | null> {
    await this.ensureInitialized();
    return this.preferences.get(userId) || null;
  }

  async updateUserPreferences(userId: string, updates: Partial<NotificationPreference>): Promise<NotificationPreference> {
    await this.ensureInitialized();
    const existing = this.preferences.get(userId) || {
      userId,
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      categories: {
        booking: true,
        payment: true,
        system: true,
        promotion: true,
        reminder: true,
        review: true,
        security: true
      },
      quietHours: {
        enabled: false,
        startTime: '22:00',
        endTime: '08:00',
        timezone: 'UTC'
      },
      frequency: 'IMMEDIATE',
      updatedAt: new Date().toISOString()
    };

    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.preferences.set(userId, updated);
    return updated;
  }

  // Bulk operations
  async sendBulkNotification(userIds: string[], notificationData: Omit<Notification, 'id' | 'userId' | 'createdAt'>): Promise<Notification[]> {
    const notifications: Notification[] = [];
    
    for (const userId of userIds) {
      const notification = await this.createNotification({
        ...notificationData,
        userId
      });
      notifications.push(notification);
    }
    
    return notifications;
  }

  // Analytics and stats
  async getNotificationStats(userId?: string): Promise<NotificationStats> {
    await this.ensureInitialized();
    let notifications = Array.from(this.notifications.values());
    
    if (userId) {
      notifications = notifications.filter(n => n.userId === userId);
    }

    const totalSent = notifications.length;
    const totalRead = notifications.filter(n => n.isRead).length;
    const readRate = totalSent > 0 ? (totalRead / totalSent) * 100 : 0;

    const emailsSent = notifications.filter(n => n.isEmailSent).length;
    const pushsSent = notifications.filter(n => n.isPushSent).length;

    // Group by type
    const byType = notifications.reduce((acc, notification) => {
      if (!acc[notification.type]) {
        acc[notification.type] = { sent: 0, read: 0, readRate: 0 };
      }
      acc[notification.type].sent++;
      if (notification.isRead) {
        acc[notification.type].read++;
      }
      acc[notification.type].readRate = (acc[notification.type].read / acc[notification.type].sent) * 100;
      return acc;
    }, {} as Record<string, { sent: number; read: number; readRate: number }>);

    // Group by category
    const byCategory = notifications.reduce((acc, notification) => {
      if (!acc[notification.category]) {
        acc[notification.category] = { sent: 0, read: 0, readRate: 0 };
      }
      acc[notification.category].sent++;
      if (notification.isRead) {
        acc[notification.category].read++;
      }
      acc[notification.category].readRate = (acc[notification.category].read / acc[notification.category].sent) * 100;
      return acc;
    }, {} as Record<string, { sent: number; read: number; readRate: number }>);

    // Recent trends (last 7 days)
    const recentTrends = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      
      const dayNotifications = notifications.filter(n => 
        n.createdAt.startsWith(dateStr)
      );
      
      const sent = dayNotifications.length;
      const read = dayNotifications.filter(n => n.isRead).length;
      
      return {
        period: dateStr,
        sent,
        read,
        readRate: sent > 0 ? (read / sent) * 100 : 0
      };
    });

    return {
      totalSent,
      totalRead,
      readRate,
      emailsSent,
      emailDeliveryRate: 95, // Mock delivery rate
      pushsSent,
      pushDeliveryRate: 88, // Mock delivery rate
      byType,
      byCategory,
      recentTrends
    };
  }

  // Private helper methods
  private async processSending(notification: Notification) {
    const preferences = await this.getUserPreferences(notification.userId);
    if (!preferences) return;

    // Check if notifications are enabled for this category
    const categoryKey = notification.type.toLowerCase() as keyof typeof preferences.categories;
    if (!preferences.categories[categoryKey]) return;

    // Check quiet hours
    if (preferences.quietHours.enabled && this.isInQuietHours(preferences.quietHours)) {
      // Schedule for later or skip
      return;
    }

    // Simulate sending (in real app, integrate with email/push services)
    if (preferences.emailNotifications) {
      notification.isEmailSent = true;
      notification.emailSentAt = new Date().toISOString();
    }

    if (preferences.pushNotifications) {
      notification.isPushSent = true;
      notification.pushSentAt = new Date().toISOString();
    }

    this.notifications.set(notification.id, notification);
  }

  private isInQuietHours(quietHours: NotificationPreference['quietHours']): boolean {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
    
    return currentTime >= quietHours.startTime || currentTime <= quietHours.endTime;
  }
}

// Export singleton instance
export const notificationDb = new NotificationDatabase();