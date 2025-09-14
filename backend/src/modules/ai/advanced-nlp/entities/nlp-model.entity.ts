import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ConversationLog } from './conversation-log.entity';

export enum NLPModelType {
  INTENT_RECOGNITION = 'intent_recognition',
  ENTITY_EXTRACTION = 'entity_extraction',
  SENTIMENT_ANALYSIS = 'sentiment_analysis',
  EMOTION_DETECTION = 'emotion_detection',
  TEXT_GENERATION = 'text_generation',
  TRANSLATION = 'translation',
  SUMMARIZATION = 'summarization',
}

export enum NLPModelStatus {
  TRAINING = 'training',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
}

@Entity('nlp_models')
export class NLPModel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: NLPModelType,
  })
  type: NLPModelType;

  @Column({
    type: 'enum',
    enum: NLPModelStatus,
    default: NLPModelStatus.INACTIVE,
  })
  status: NLPModelStatus;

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

  @Column('text', { nullable: true })
  supportedLanguages: string; // JSON array of language codes

  @Column('timestamp', { nullable: true })
  lastTrained: Date;

  @Column('timestamp', { nullable: true })
  lastUsed: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ConversationLog, (log) => log.model)
  conversations: ConversationLog[];
}
