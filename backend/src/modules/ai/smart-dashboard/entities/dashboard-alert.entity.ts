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

export enum AlertType {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  SUCCESS = 'success',
  CRITICAL = 'critical',
}

export enum AlertStatus {
  ACTIVE = 'active',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

export enum AlertCategory {
  SYSTEM = 'system',
  PERFORMANCE = 'performance',
  SECURITY = 'security',
  BUSINESS = 'business',
  USER = 'user',
  CAR = 'car',
  BOOKING = 'booking',
  PAYMENT = 'payment',
}

@Entity('dashboard_alerts')
export class DashboardAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  title: string;

  @Column('text')
  message: string;

  @Column({
    type: 'enum',
    enum: AlertType,
  })
  type: AlertType;

  @Column({
    type: 'enum',
    enum: AlertCategory,
  })
  category: AlertCategory;

  @Column({
    type: 'enum',
    enum: AlertStatus,
    default: AlertStatus.ACTIVE,
  })
  status: AlertStatus;

  @Column('int', { default: 1 })
  priority: number; // 1-5, where 5 is highest

  @Column('json', { nullable: true })
  data: Record<string, any>; // Additional alert data

  @Column('json', { nullable: true })
  actions: any[]; // Available actions for this alert

  @Column('timestamp', { nullable: true })
  acknowledgedAt: Date;

  @Column('text', { nullable: true })
  acknowledgedBy: string;

  @Column('timestamp', { nullable: true })
  resolvedAt: Date;

  @Column('text', { nullable: true })
  resolvedBy: string;

  @Column('text', { nullable: true })
  resolutionNotes: string;

  @Column('boolean', { default: false })
  isRead: boolean;

  @Column('timestamp', { nullable: true })
  readAt: Date;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user: User;
}
