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

export enum RouteType {
  FASTEST = 'fastest',
  SHORTEST = 'shortest',
  ECO = 'eco',
  SCENIC = 'scenic',
  AVOID_TOLLS = 'avoid_tolls',
  AVOID_HIGHWAYS = 'avoid_highways',
}

export enum RouteStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('routes')
export class Route {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column('decimal', { precision: 10, scale: 8 })
  startLatitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  startLongitude: number;

  @Column('text')
  startAddress: string;

  @Column('decimal', { precision: 10, scale: 8 })
  endLatitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  endLongitude: number;

  @Column('text')
  endAddress: string;

  @Column({
    type: 'enum',
    enum: RouteType,
    default: RouteType.FASTEST,
  })
  routeType: RouteType;

  @Column({
    type: 'enum',
    enum: RouteStatus,
    default: RouteStatus.ACTIVE,
  })
  status: RouteStatus;

  @Column('json')
  waypoints: any[]; // Array of intermediate points

  @Column('json')
  routeData: Record<string, any>; // Complete route information

  @Column('float')
  distance: number; // in kilometers

  @Column('float')
  duration: number; // in minutes

  @Column('float', { nullable: true })
  fuelConsumption: number; // in liters

  @Column('float', { nullable: true })
  carbonFootprint: number; // in kg CO2

  @Column('json', { nullable: true })
  trafficInfo: Record<string, any>;

  @Column('json', { nullable: true })
  weatherInfo: Record<string, any>;

  @Column('timestamp', { nullable: true })
  startTime: Date;

  @Column('timestamp', { nullable: true })
  endTime: Date;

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
