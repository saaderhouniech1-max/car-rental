import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum MetricType {
  COUNT = 'count',
  SUM = 'sum',
  AVERAGE = 'average',
  PERCENTAGE = 'percentage',
  RATIO = 'ratio',
  TREND = 'trend',
  CUSTOM = 'custom',
}

export enum MetricCategory {
  REVENUE = 'revenue',
  BOOKINGS = 'bookings',
  USERS = 'users',
  CARS = 'cars',
  PERFORMANCE = 'performance',
  TRAFFIC = 'traffic',
  CHAT = 'chat',
  NOTIFICATIONS = 'notifications',
}

@Entity('dashboard_metrics')
export class DashboardMetric {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: MetricType,
  })
  type: MetricType;

  @Column({
    type: 'enum',
    enum: MetricCategory,
  })
  category: MetricCategory;

  @Column('float')
  value: number;

  @Column('float', { nullable: true })
  previousValue: number;

  @Column('float', { nullable: true })
  change: number; // Percentage change

  @Column('text', { nullable: true })
  unit: string; // e.g., 'SAR', 'bookings', 'users'

  @Column('json')
  calculation: Record<string, any>; // How the metric is calculated

  @Column('json', { nullable: true })
  thresholds: Record<string, any>; // Threshold values for alerts

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @Column('timestamp')
  timestamp: Date;

  @Column('boolean', { default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
