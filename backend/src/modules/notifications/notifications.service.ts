import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Notification, NotificationType } from '../../entities/notification.entity';
import { User, UserRole } from '../../entities/user.entity';
import { CreateNotificationDto, UpdateNotificationDto, NotificationSearchDto, SendPushNotificationDto, RegisterDeviceTokenDto } from './dto/notification.dto';
import { FirebaseService, PushNotificationPayload } from './firebase.service';

export interface NotificationSearchResult {
  notifications: Notification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  byType: { [key in NotificationType]: number };
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private firebaseService: FirebaseService,
  ) {}

  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const { user_id, type, title, message, data, channels } = createNotificationDto;

    // Check if user exists
    const user = await this.usersRepository.findOne({ where: { id: user_id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create notification
    const notification = this.notificationsRepository.create({
      ...createNotificationDto,
      is_read: false,
    });

    const savedNotification = await this.notificationsRepository.save(notification);

    // Send push notification if requested
    if (channels && channels.includes('push') && user.device_token) {
      await this.sendPushNotificationToUser(user_id, {
        title,
        message,
        data,
        priority: 'normal',
      });
    }

    return savedNotification;
  }

  async findAll(searchDto: NotificationSearchDto, userRole: UserRole, userId?: string): Promise<NotificationSearchResult> {
    const { page = 1, limit = 10, user_id, type, read } = searchDto;

    const queryBuilder = this.notificationsRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.user', 'user');

    // Apply filters
    if (user_id) {
      queryBuilder.andWhere('notification.user_id = :user_id', { user_id });
    } else if (userRole === UserRole.USER && userId) {
      // Regular users can only see their own notifications
      queryBuilder.andWhere('notification.user_id = :userId', { userId });
    }

    if (type) {
      queryBuilder.andWhere('notification.type = :type', { type });
    }

    if (read !== undefined) {
      queryBuilder.andWhere('notification.is_read = :read', { read });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('notification.created_at', 'DESC');

    const notifications = await queryBuilder.getMany();

    return {
      notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userRole: UserRole, userId?: string): Promise<Notification> {
    const notification = await this.notificationsRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    // Check if user has permission to view this notification
    if (userRole === UserRole.USER && notification.user_id !== userId) {
      throw new ForbiddenException('You can only view your own notifications');
    }

    return notification;
  }

  async update(id: string, updateNotificationDto: UpdateNotificationDto, userRole: UserRole, userId?: string): Promise<Notification> {
    const notification = await this.findOne(id, userRole, userId);

    // Check if user has permission to update this notification
    if (userRole === UserRole.USER && notification.user_id !== userId) {
      throw new ForbiddenException('You can only update your own notifications');
    }

    // Update notification
    Object.assign(notification, updateNotificationDto);

    return await this.notificationsRepository.save(notification);
  }

  async markAsRead(id: string, userRole: UserRole, userId?: string): Promise<Notification> {
    return await this.update(id, { read: true }, userRole, userId);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationsRepository.update(
      { user_id: userId, is_read: false },
      { is_read: true }
    );
  }

  async remove(id: string, userRole: UserRole, userId?: string): Promise<void> {
    const notification = await this.findOne(id, userRole, userId);

    // Check if user has permission to delete this notification
    if (userRole === UserRole.USER && notification.user_id !== userId) {
      throw new ForbiddenException('You can only delete your own notifications');
    }

    await this.notificationsRepository.remove(notification);
  }

  async getUserNotifications(userId: string, page: number = 1, limit: number = 10): Promise<NotificationSearchResult> {
    const queryBuilder = this.notificationsRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.user', 'user')
      .where('notification.user_id = :userId', { userId });

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('notification.created_at', 'DESC');

    const notifications = await queryBuilder.getMany();

    return {
      notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getNotificationStatistics(userRole: UserRole, userId?: string): Promise<NotificationStats> {
    const queryBuilder = this.notificationsRepository.createQueryBuilder('notification');

    // Apply user filter for regular users
    if (userRole === UserRole.USER && userId) {
      queryBuilder.where('notification.user_id = :userId', { userId });
    }

    const total = await queryBuilder.getCount();

    const unread = await queryBuilder
      .where('notification.is_read = :read', { read: false })
      .getCount();

    const read = total - unread;

    // Get statistics by type
    const typeStats = await queryBuilder
      .select('notification.type', 'type')
      .addSelect('COUNT(notification.id)', 'count')
      .groupBy('notification.type')
      .getRawMany();

    const byType = {
      [NotificationType.BOOKING]: 0,
      [NotificationType.PAYMENT]: 0,
      [NotificationType.MAINTENANCE]: 0,
      [NotificationType.SYSTEM]: 0,
    };

    typeStats.forEach((stat) => {
      byType[stat.type] = parseInt(stat.count);
    });

    return {
      total,
      unread,
      read,
      byType,
    };
  }

  async sendPushNotificationToUser(userId: string, payload: PushNotificationPayload): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || !user.device_token) {
      return false;
    }

    const result = await this.firebaseService.sendPushNotification(user.device_token, payload);
    return result.success;
  }

  async sendPushNotification(sendPushNotificationDto: SendPushNotificationDto): Promise<boolean> {
    const { user_id, title, message, data, priority } = sendPushNotificationDto;

    // Check if user exists
    const user = await this.usersRepository.findOne({ where: { id: user_id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.device_token) {
      throw new BadRequestException('User has no registered device token');
    }

    const result = await this.firebaseService.sendPushNotification(user.device_token, {
      title,
      message,
      data,
      priority,
    });

    return result.success;
  }

  async registerDeviceToken(userId: string, registerDeviceTokenDto: RegisterDeviceTokenDto): Promise<void> {
    const { device_token, platform, app_version } = registerDeviceTokenDto;

    // Validate FCM token
    if (!this.firebaseService.isValidFCMToken(device_token)) {
      throw new BadRequestException('Invalid device token format');
    }

    // Update user's device token
    await this.usersRepository.update(userId, {
      device_token,
      platform,
      app_version,
    });
  }

  async sendBulkNotification(
    userIds: string[],
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<void> {
    const notifications = userIds.map(userId =>
      this.notificationsRepository.create({
        user_id: userId,
        type,
        title,
        message,
        data,
        is_read: false,
      })
    );

    await this.notificationsRepository.save(notifications);

    // Send push notifications to users with device tokens
    const users = await this.usersRepository.find({
      where: { id: In(userIds) },
      select: ['id', 'device_token'],
    });

    const usersWithTokens = users.filter(user => user.device_token);
    const deviceTokens = usersWithTokens.map(user => user.device_token);

    if (deviceTokens.length > 0) {
      await this.firebaseService.sendPushNotificationToMultiple(deviceTokens, {
        title,
        message,
        data,
        priority: 'normal',
      });
    }
  }

  async sendTopicNotification(
    topic: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<boolean> {
    const result = await this.firebaseService.sendTopicNotification(topic, {
      title,
      message,
      data,
      priority: 'normal',
    });

    return result.success;
  }

  async subscribeUserToTopic(userId: string, topic: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || !user.device_token) {
      return false;
    }

    return await this.firebaseService.subscribeToTopic(user.device_token, topic);
  }

  async unsubscribeUserFromTopic(userId: string, topic: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || !user.device_token) {
      return false;
    }

    return await this.firebaseService.unsubscribeFromTopic(user.device_token, topic);
  }

  // Helper method to create system notifications
  async createSystemNotification(
    userId: string,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<Notification> {
    return await this.create({
      user_id: userId,
      type: NotificationType.SYSTEM,
      title,
      message,
      data,
      channels: ['push'],
    });
  }

  // Helper method to create booking notifications
  async createBookingNotification(
    userId: string,
    title: string,
    message: string,
    bookingId: string,
    data?: Record<string, any>
  ): Promise<Notification> {
    return await this.create({
      user_id: userId,
      type: NotificationType.BOOKING,
      title,
      message,
      data: { booking_id: bookingId, ...data },
      channels: ['push'],
    });
  }

  // Helper method to create payment notifications
  async createPaymentNotification(
    userId: string,
    title: string,
    message: string,
    paymentId: string,
    data?: Record<string, any>
  ): Promise<Notification> {
    return await this.create({
      user_id: userId,
      type: NotificationType.PAYMENT,
      title,
      message,
      data: { payment_id: paymentId, ...data },
      channels: ['push'],
    });
  }
}
