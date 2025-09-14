import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Car } from './car.entity';

export enum MaintenanceType {
  SCHEDULED = 'scheduled',
  REPAIR = 'repair',
  INSPECTION = 'inspection',
}

export enum MaintenanceStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

@Entity('maintenance')
@Index(['car_id'])
@Index(['status'])
export class Maintenance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  car_id: string;

  @Column({
    type: 'enum',
    enum: MaintenanceType,
  })
  type: MaintenanceType;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  cost: number;

  @Column({ type: 'timestamp', nullable: true })
  start_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  end_date: Date;

  @Column({
    type: 'enum',
    enum: MaintenanceStatus,
    default: MaintenanceStatus.SCHEDULED,
  })
  status: MaintenanceStatus;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  // Relations
  @ManyToOne(() => Car, (car) => car.maintenance)
  @JoinColumn({ name: 'car_id' })
  car: Car;

  // Virtual properties
  get isCompleted(): boolean {
    return this.status === MaintenanceStatus.COMPLETED;
  }

  get isInProgress(): boolean {
    return this.status === MaintenanceStatus.IN_PROGRESS;
  }

  get durationInDays(): number {
    if (!this.start_date || !this.end_date) return 0;
    const diffTime = Math.abs(this.end_date.getTime() - this.start_date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get formattedCost(): string {
    if (!this.cost) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(this.cost);
  }
}
