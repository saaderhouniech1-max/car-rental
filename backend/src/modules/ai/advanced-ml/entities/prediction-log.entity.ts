import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { MLModel } from './ml-model.entity';

@Entity('prediction_logs')
export class PredictionLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  modelId: string;

  @Column()
  input: string; // JSON string of input data

  @Column()
  output: string; // JSON string of prediction output

  @Column('float', { nullable: true })
  confidence: number;

  @Column('float', { nullable: true })
  processingTime: number; // in milliseconds

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @Column('boolean', { default: false })
  isError: boolean;

  @Column('text', { nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => MLModel, (model) => model.predictions)
  @JoinColumn({ name: 'modelId' })
  model: MLModel;
}
