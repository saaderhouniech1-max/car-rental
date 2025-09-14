import { Injectable } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationType } from '../../entities/notification.entity';

export interface NotificationEvent {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  channels?: string[];
}

@Injectable()
export class NotificationEventsService {
  constructor(private readonly notificationsService: NotificationsService) {}

  // Booking related notifications
  async onBookingCreated(userId: string, bookingId: string, carName: string): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.BOOKING,
      title: 'Booking Confirmed',
      message: `Your booking for ${carName} has been confirmed successfully.`,
      data: { booking_id: bookingId, car_name: carName },
      channels: ['push', 'in-app'],
    });
  }

  async onBookingCancelled(userId: string, bookingId: string, carName: string): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.BOOKING,
      title: 'Booking Cancelled',
      message: `Your booking for ${carName} has been cancelled.`,
      data: { booking_id: bookingId, car_name: carName },
      channels: ['push', 'in-app'],
    });
  }

  async onBookingReminder(userId: string, bookingId: string, carName: string, startDate: string): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.BOOKING,
      title: 'Booking Reminder',
      message: `Your booking for ${carName} starts tomorrow at ${startDate}.`,
      data: { booking_id: bookingId, car_name: carName, start_date: startDate },
      channels: ['push', 'in-app'],
    });
  }

  // Payment related notifications
  async onPaymentSuccess(userId: string, paymentId: string, amount: number): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.PAYMENT,
      title: 'Payment Successful',
      message: `Payment of $${amount} has been processed successfully.`,
      data: { payment_id: paymentId, amount },
      channels: ['push', 'in-app'],
    });
  }

  async onPaymentFailed(userId: string, paymentId: string, amount: number): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.PAYMENT,
      title: 'Payment Failed',
      message: `Payment of $${amount} has failed. Please try again.`,
      data: { payment_id: paymentId, amount },
      channels: ['push', 'in-app'],
    });
  }

  async onRefundProcessed(userId: string, paymentId: string, amount: number): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.PAYMENT,
      title: 'Refund Processed',
      message: `Refund of $${amount} has been processed and will appear in your account within 3-5 business days.`,
      data: { payment_id: paymentId, amount },
      channels: ['push', 'in-app'],
    });
  }

  // System notifications
  async onSystemMaintenance(userId: string, message: string): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.SYSTEM,
      title: 'System Maintenance',
      message,
      data: { maintenance: true },
      channels: ['push', 'in-app'],
    });
  }

  async onWelcomeMessage(userId: string, userName: string): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.SYSTEM,
      title: 'Welcome to Nas Laan!',
      message: `Welcome ${userName}! Thank you for joining our car rental platform.`,
      data: { welcome: true },
      channels: ['push', 'in-app'],
    });
  }

  // Maintenance notifications
  async onCarMaintenance(userId: string, carId: string, carName: string, maintenanceType: string): Promise<void> {
    await this.notificationsService.create({
      user_id: userId,
      type: NotificationType.MAINTENANCE,
      title: 'Car Maintenance Update',
      message: `${carName} is scheduled for ${maintenanceType} maintenance.`,
      data: { car_id: carId, car_name: carName, maintenance_type: maintenanceType },
      channels: ['push', 'in-app'],
    });
  }

  // Bulk notifications for admin
  async sendBulkSystemNotification(
    userIds: string[],
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<void> {
    await this.notificationsService.sendBulkNotification(
      userIds,
      NotificationType.SYSTEM,
      title,
      message,
      data
    );
  }

  // Topic notifications
  async sendTopicNotification(
    topic: string,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<boolean> {
    return await this.notificationsService.sendTopicNotification(
      topic,
      NotificationType.SYSTEM,
      title,
      message,
      data
    );
  }
}
