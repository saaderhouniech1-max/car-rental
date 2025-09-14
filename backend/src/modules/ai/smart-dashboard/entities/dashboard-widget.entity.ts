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

export enum WidgetType {
  CHART = 'chart',
  METRIC = 'metric',
  TABLE = 'table',
  LIST = 'list',
  MAP = 'map',
  GAUGE = 'gauge',
  PROGRESS = 'progress',
  ALERT = 'alert',
}

export enum ChartType {
  LINE = 'line',
  BAR = 'bar',
  PIE = 'pie',
  DOUGHNUT = 'doughnut',
  AREA = 'area',
  SCATTER = 'scatter',
  RADAR = 'radar',
}

export enum DataSource {
  BOOKINGS = 'bookings',
  REVENUE = 'revenue',
  CARS = 'cars',
  USERS = 'users',
  TRAFFIC = 'traffic',
  CHAT = 'chat',
  NOTIFICATIONS = 'notifications',
  CUSTOM = 'custom',
}

@Entity('dashboard_widgets')
export class DashboardWidget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: WidgetType,
  })
  type: WidgetType;

  @Column({
    type: 'enum',
    enum: ChartType,
    nullable: true,
  })
  chartType: ChartType;

  @Column({
    type: 'enum',
    enum: DataSource,
  })
  dataSource: DataSource;

  @Column('json')
  configuration: Record<string, any>; // Widget configuration

  @Column('json')
  dataQuery: Record<string, any>; // Data query parameters

  @Column('int')
  positionX: number;

  @Column('int')
  positionY: number;

  @Column('int')
  width: number;

  @Column('int')
  height: number;

  @Column('json', { nullable: true })
  styling: Record<string, any>; // Widget styling

  @Column('boolean', { default: true })
  isVisible: boolean;

  @Column('boolean', { default: false })
  isRefreshable: boolean;

  @Column('int', { default: 300 })
  refreshInterval: number; // in seconds

  @Column('timestamp', { nullable: true })
  lastRefreshed: Date;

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
