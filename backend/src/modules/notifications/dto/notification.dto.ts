import { IsString, IsOptional, IsEnum, IsUUID, IsBoolean, IsArray, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../../../entities/notification.entity';

export class CreateNotificationDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  user_id: string;

  @ApiProperty({ example: 'booking', enum: NotificationType })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ example: 'Booking Confirmed' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Your booking for Toyota Camry has been confirmed' })
  @IsString()
  message: string;

  @ApiProperty({ example: { booking_id: '550e8400-e29b-41d4-a716-446655440000' }, required: false })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @ApiProperty({ example: ['email', 'push'], required: false })
  @IsOptional()
  @IsArray()
  channels?: string[];
}

export class UpdateNotificationDto {
  @ApiProperty({ example: true })
  @IsOptional()
  @IsBoolean()
  read?: boolean;

  @ApiProperty({ example: 'Updated notification message' })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ example: { updated_data: 'value' }, required: false })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

export class NotificationSearchDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', required: false })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiProperty({ example: 'booking', required: false, enum: NotificationType })
  @IsOptional()
  @IsEnum(NotificationType)
  type?: NotificationType;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  read?: boolean;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  page?: number = 1;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  limit?: number = 10;
}

export class SendPushNotificationDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  user_id: string;

  @ApiProperty({ example: 'Booking Reminder' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Your booking starts in 2 hours' })
  @IsString()
  message: string;

  @ApiProperty({ example: { booking_id: '550e8400-e29b-41d4-a716-446655440000' }, required: false })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @ApiProperty({ example: 'high', required: false })
  @IsOptional()
  @IsString()
  priority?: 'high' | 'normal' = 'normal';
}

export class RegisterDeviceTokenDto {
  @ApiProperty({ example: 'fcm_token_example_123' })
  @IsString()
  device_token: string;

  @ApiProperty({ example: 'android', required: false })
  @IsOptional()
  @IsString()
  platform?: string;

  @ApiProperty({ example: '1.0.0', required: false })
  @IsOptional()
  @IsString()
  app_version?: string;
}
