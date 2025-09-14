import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum TrafficLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  SEVERE = 'severe',
}

@Entity('traffic_data')
export class TrafficData {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Column('text')
  roadName: string;

  @Column({
    type: 'enum',
    enum: TrafficLevel,
  })
  trafficLevel: TrafficLevel;

  @Column('float')
  speed: number; // Average speed in km/h

  @Column('float')
  congestion: number; // Congestion percentage (0-100)

  @Column('text', { nullable: true })
  incident: string; // Description of traffic incident

  @Column('json', { nullable: true })
  weatherConditions: Record<string, any>;

  @Column('json', { nullable: true })
  roadConditions: Record<string, any>;

  @Column('timestamp')
  timestamp: Date;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
