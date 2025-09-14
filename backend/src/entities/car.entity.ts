import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Booking } from './booking.entity';
import { Review } from './review.entity';
import { Maintenance } from './maintenance.entity';

export enum FuelType {
  GASOLINE = 'gasoline',
  DIESEL = 'diesel',
  ELECTRIC = 'electric',
  HYBRID = 'hybrid',
}

export enum Transmission {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
}

export enum CarStatus {
  AVAILABLE = 'available',
  MAINTENANCE = 'maintenance',
  RENTED = 'rented',
  INACTIVE = 'inactive',
}

@Entity('cars')
@Index(['status'])
@Index(['location_lat', 'location_lng'])
@Index(['brand', 'model'])
@Index(['owner_id'])
export class Car {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  owner_id: string;

  @Column({ type: 'varchar', length: 100 })
  brand: string;

  @Column({ type: 'varchar', length: 100 })
  model: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  license_plate: string;

  @Column({ type: 'varchar', length: 17, nullable: true })
  vin: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  color: string;

  @Column({
    type: 'enum',
    enum: FuelType,
    nullable: true,
  })
  fuel_type: FuelType;

  @Column({
    type: 'enum',
    enum: Transmission,
    nullable: true,
  })
  transmission: Transmission;

  @Column({ type: 'int', default: 5 })
  seats: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  daily_rate: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  hourly_rate: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  features: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  images: string[];

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  location_lat: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  location_lng: number;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({
    type: 'enum',
    enum: CarStatus,
    default: CarStatus.AVAILABLE,
  })
  status: CarStatus;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.cars)
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(() => Booking, (booking) => booking.car)
  bookings: Booking[];

  @OneToMany(() => Review, (review) => review.car)
  reviews: Review[];

  @OneToMany(() => Maintenance, (maintenance) => maintenance.car)
  maintenance: Maintenance[];

  // Virtual properties
  get fullName(): string {
    return `${this.brand} ${this.model} ${this.year}`;
  }

  get averageRating(): number {
    if (!this.reviews || this.reviews.length === 0) return 0;
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    return totalRating / this.reviews.length;
  }

  get isAvailable(): boolean {
    return this.status === CarStatus.AVAILABLE;
  }

  get isRented(): boolean {
    return this.status === CarStatus.RENTED;
  }

  get isInMaintenance(): boolean {
    return this.status === CarStatus.MAINTENANCE;
  }
}
