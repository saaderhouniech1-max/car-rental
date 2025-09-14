import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../../../entities/user.entity';

export enum NotificationType {
  BOOKING_CONFIRMATION = 'booking_confirmation',
  BOOKING_REMINDER = 'booking_reminder',
  BOOKING_CANCELLATION = 'booking_cancellation',
  PAYMENT_SUCCESS = 'payment_success',
  PAYMENT_FAILED = 'payment_failed',
  CAR_AVAILABLE = 'car_available',
  PROMOTION = 'promotion',
  SYSTEM_UPDATE = 'system_update',
  SECURITY_ALERT = 'security_alert',
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
}

@Entity('push_notifications')
export class PushNotification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  deviceToken: string;

  @Column()
  title: string;

  @Column('text')
  body: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.PENDING,
  })
  status: NotificationStatus;

  @Column('json', { nullable: true })
  data: Record<string, any>;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @Column('timestamp', { nullable: true })
  scheduledAt: Date;

  @Column('timestamp', { nullable: true })
  sentAt: Date;

  @Column('timestamp', { nullable: true })
  deliveredAt: Date;

  @Column('timestamp', { nullable: true })
  readAt: Date;

  @Column('text', { nullable: true })
  errorMessage: string;

  @Column('int', { default: 0 })
  retryCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user: User;
}
