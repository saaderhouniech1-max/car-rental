import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { PredictionLog } from './prediction-log.entity';

export enum ModelType {
  RECOMMENDATION = 'recommendation',
  DEMAND_PREDICTION = 'demand_prediction',
  SENTIMENT_ANALYSIS = 'sentiment_analysis',
  FRAUD_DETECTION = 'fraud_detection',
  DYNAMIC_PRICING = 'dynamic_pricing',
  ROUTE_PLANNING = 'route_planning',
}

export enum ModelStatus {
  TRAINING = 'training',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
}

@Entity('ml_models')
export class MLModel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: ModelType,
  })
  type: ModelType;

  @Column({
    type: 'enum',
    enum: ModelStatus,
    default: ModelStatus.INACTIVE,
  })
  status: ModelStatus;

  @Column('json')
  parameters: Record<string, any>;

  @Column('json', { nullable: true })
  metrics: Record<string, number>;

  @Column('text', { nullable: true })
  modelPath: string;

  @Column('int', { default: 0 })
  version: number;

  @Column('float', { default: 0 })
  accuracy: number;

  @Column('timestamp', { nullable: true })
  lastTrained: Date;

  @Column('timestamp', { nullable: true })
  lastUsed: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => PredictionLog, (log) => log.model)
  predictions: PredictionLog[];
}
