import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Car } from './car.entity';
import { Payment } from './payment.entity';
import { Review } from './review.entity';

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

// Use PaymentStatus from payment.entity.ts instead
import { PaymentStatus } from './payment.entity';

@Entity('bookings')
@Index(['start_date', 'end_date'])
@Index(['status'])
@Index(['user_id'])
@Index(['car_id'])
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'uuid' })
  car_id: string;

  @Column({ type: 'timestamp' })
  start_date: Date;

  @Column({ type: 'timestamp' })
  end_date: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  pickup_location: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  dropoff_location: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_amount: number;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  payment_status: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.bookings)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Car, (car) => car.bookings)
  @JoinColumn({ name: 'car_id' })
  car: Car;

  @OneToOne(() => Payment, (payment) => payment.booking)
  payment: Payment;

  @OneToOne(() => Review, (review) => review.booking)
  review: Review;

  // Virtual properties
  get durationInDays(): number {
    const diffTime = Math.abs(this.end_date.getTime() - this.start_date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isActive(): boolean {
    return this.status === BookingStatus.ACTIVE;
  }

  get isCompleted(): boolean {
    return this.status === BookingStatus.COMPLETED;
  }

  get isCancelled(): boolean {
    return this.status === BookingStatus.CANCELLED;
  }

  get isPaid(): boolean {
    return this.payment_status === PaymentStatus.COMPLETED;
  }
}
