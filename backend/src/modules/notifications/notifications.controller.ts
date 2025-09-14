import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto, UpdateNotificationDto, NotificationSearchDto, SendPushNotificationDto, RegisterDeviceTokenDto } from './dto/notification.dto';
import { NotificationType } from '../../entities/notification.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Create a new notification (Admin/Moderator only)' })
  @ApiResponse({ status: 201, description: 'Notification created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid notification data' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async create(@Body() createNotificationDto: CreateNotificationDto) {
    return await this.notificationsService.create(createNotificationDto);
  }

  @Post('push')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Send push notification to user (Admin/Moderator only)' })
  @ApiResponse({ status: 200, description: 'Push notification sent successfully' })
  @ApiResponse({ status: 400, description: 'Invalid push notification data' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async sendPushNotification(@Body() sendPushNotificationDto: SendPushNotificationDto) {
    const success = await this.notificationsService.sendPushNotification(sendPushNotificationDto);
    return { success, message: success ? 'Push notification sent successfully' : 'Failed to send push notification' };
  }

  @Post('register-device')
  @ApiOperation({ summary: 'Register device token for push notifications' })
  @ApiResponse({ status: 200, description: 'Device token registered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid device token' })
  async registerDeviceToken(
    @Body() registerDeviceTokenDto: RegisterDeviceTokenDto,
    @Request() req
  ) {
    await this.notificationsService.registerDeviceToken(req.user.id, registerDeviceTokenDto);
    return { message: 'Device token registered successfully' };
  }

  @Get()
  @ApiOperation({ summary: 'Get all notifications with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Notifications retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'user_id', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, enum: ['booking', 'payment', 'maintenance', 'system'] })
  @ApiQuery({ name: 'read', required: false, type: Boolean })
  async findAll(@Query() searchDto: NotificationSearchDto, @Request() req) {
    return await this.notificationsService.findAll(searchDto, req.user.role, req.user.id);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get notification statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStatistics(@Request() req) {
    return await this.notificationsService.getNotificationStatistics(req.user.role, req.user.id);
  }

  @Get('my-notifications')
  @ApiOperation({ summary: 'Get current user notifications' })
  @ApiResponse({ status: 200, description: 'User notifications retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getMyNotifications(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Request() req
  ) {
    return await this.notificationsService.getUserNotifications(req.user.id, page, limit);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notifications count for current user' })
  @ApiResponse({ status: 200, description: 'Unread count retrieved successfully' })
  async getUnreadCount(@Request() req) {
    const stats = await this.notificationsService.getNotificationStatistics(req.user.role, req.user.id);
    return { unreadCount: stats.unread };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific notification by ID' })
  @ApiResponse({ status: 200, description: 'Notification retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async findOne(@Param('id') id: string, @Request() req) {
    return await this.notificationsService.findOne(id, req.user.role, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a notification' })
  @ApiResponse({ status: 200, description: 'Notification updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid update data' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async update(
    @Param('id') id: string,
    @Body() updateNotificationDto: UpdateNotificationDto,
    @Request() req
  ) {
    return await this.notificationsService.update(id, updateNotificationDto, req.user.role, req.user.id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async markAsRead(@Param('id') id: string, @Request() req) {
    return await this.notificationsService.markAsRead(id, req.user.role, req.user.id);
  }

  @Patch('mark-all-read')
  @ApiOperation({ summary: 'Mark all notifications as read for current user' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  async markAllAsRead(@Request() req) {
    await this.notificationsService.markAllAsRead(req.user.id);
    return { message: 'All notifications marked as read' };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a notification' })
  @ApiResponse({ status: 200, description: 'Notification deleted successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.notificationsService.remove(id, req.user.role, req.user.id);
    return { message: 'Notification deleted successfully' };
  }

  @Post('bulk')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Send bulk notifications to multiple users (Admin/Moderator only)' })
  @ApiResponse({ status: 200, description: 'Bulk notifications sent successfully' })
  @ApiResponse({ status: 400, description: 'Invalid bulk notification data' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async sendBulkNotification(
    @Body() bulkNotificationDto: {
      userIds: string[];
      type: NotificationType;
      title: string;
      message: string;
      data?: Record<string, any>;
    }
  ) {
    await this.notificationsService.sendBulkNotification(
      bulkNotificationDto.userIds,
      bulkNotificationDto.type,
      bulkNotificationDto.title,
      bulkNotificationDto.message,
      bulkNotificationDto.data
    );
    return { message: 'Bulk notifications sent successfully' };
  }

  @Post('topic/:topic')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Send topic notification (Admin/Moderator only)' })
  @ApiResponse({ status: 200, description: 'Topic notification sent successfully' })
  @ApiResponse({ status: 400, description: 'Invalid topic notification data' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async sendTopicNotification(
    @Param('topic') topic: string,
    @Body() topicNotificationDto: {
      type: NotificationType;
      title: string;
      message: string;
      data?: Record<string, any>;
    }
  ) {
    const success = await this.notificationsService.sendTopicNotification(
      topic,
      topicNotificationDto.type,
      topicNotificationDto.title,
      topicNotificationDto.message,
      topicNotificationDto.data
    );
    return { success, message: success ? 'Topic notification sent successfully' : 'Failed to send topic notification' };
  }

  @Post('subscribe/:topic')
  @ApiOperation({ summary: 'Subscribe current user to topic' })
  @ApiResponse({ status: 200, description: 'Subscribed to topic successfully' })
  @ApiResponse({ status: 400, description: 'No device token registered' })
  async subscribeToTopic(@Param('topic') topic: string, @Request() req) {
    const success = await this.notificationsService.subscribeUserToTopic(req.user.id, topic);
    return { success, message: success ? 'Subscribed to topic successfully' : 'Failed to subscribe to topic' };
  }

  @Post('unsubscribe/:topic')
  @ApiOperation({ summary: 'Unsubscribe current user from topic' })
  @ApiResponse({ status: 200, description: 'Unsubscribed from topic successfully' })
  @ApiResponse({ status: 400, description: 'No device token registered' })
  async unsubscribeFromTopic(@Param('topic') topic: string, @Request() req) {
    const success = await this.notificationsService.unsubscribeUserFromTopic(req.user.id, topic);
    return { success, message: success ? 'Unsubscribed from topic successfully' : 'Failed to unsubscribe from topic' };
  }

  @Get('admin/all')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get all notifications for admin/moderator view' })
  @ApiResponse({ status: 200, description: 'All notifications retrieved successfully' })
  async getAllNotifications(@Query() searchDto: NotificationSearchDto, @Request() req) {
    return await this.notificationsService.findAll(searchDto, req.user.role);
  }

  @Get('admin/statistics')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get comprehensive notification statistics for admin' })
  @ApiResponse({ status: 200, description: 'Admin statistics retrieved successfully' })
  async getAdminStatistics(@Request() req) {
    return await this.notificationsService.getNotificationStatistics(req.user.role);
  }

  @Get('user/:userId')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get all notifications for a specific user (Admin/Moderator only)' })
  @ApiResponse({ status: 200, description: 'User notifications retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async getUserNotifications(
    @Param('userId') userId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.notificationsService.getUserNotifications(userId, page, limit);
  }
}
