import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { NLPModel } from './nlp-model.entity';

@Entity('conversation_logs')
export class ConversationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  modelId: string;

  @Column()
  userId: string;

  @Column('text')
  userInput: string;

  @Column('text')
  systemResponse: string;

  @Column('json', { nullable: true })
  intent: Record<string, any>;

  @Column('json', { nullable: true })
  entities: Record<string, any>[];

  @Column('json', { nullable: true })
  sentiment: Record<string, any>;

  @Column('json', { nullable: true })
  emotions: Record<string, any>;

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

  @Column('text', { nullable: true })
  language: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => NLPModel, (model) => model.conversations)
  @JoinColumn({ name: 'modelId' })
  model: NLPModel;
}
