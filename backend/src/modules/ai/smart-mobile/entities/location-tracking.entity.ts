import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../../../entities/user.entity';

@Entity('location_tracking')
export class LocationTracking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Column('decimal', { nullable: true })
  accuracy: number;

  @Column('decimal', { nullable: true })
  altitude: number;

  @Column('decimal', { nullable: true })
  speed: number;

  @Column('text', { nullable: true })
  address: string;

  @Column('text', { nullable: true })
  city: string;

  @Column('text', { nullable: true })
  country: string;

  @Column('text', { nullable: true })
  postalCode: string;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @Column('boolean', { default: false })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user: User;
}
