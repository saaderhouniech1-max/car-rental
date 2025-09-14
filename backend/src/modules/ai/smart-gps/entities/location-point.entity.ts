import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../../../entities/user.entity';

export enum PointType {
  CAR_LOCATION = 'car_location',
  PICKUP_POINT = 'pickup_point',
  DROP_OFF_POINT = 'drop_off_point',
  SERVICE_CENTER = 'service_center',
  FUEL_STATION = 'fuel_station',
  PARKING = 'parking',
  RESTAURANT = 'restaurant',
  HOTEL = 'hotel',
  ATTRACTION = 'attraction',
}

@Entity('location_points')
export class LocationPoint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Column('text')
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: PointType,
  })
  type: PointType;

  @Column('text', { nullable: true })
  address: string;

  @Column('text', { nullable: true })
  phone: string;

  @Column('text', { nullable: true })
  website: string;

  @Column('float', { nullable: true })
  rating: number;

  @Column('json', { nullable: true })
  operatingHours: Record<string, any>;

  @Column('json', { nullable: true })
  amenities: string[];

  @Column('json', { nullable: true })
  photos: string[];

  @Column('boolean', { default: true })
  isActive: boolean;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user: User;
}
