import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ChatSession } from './chat-session.entity';

@Entity('chat_contexts')
export class ChatContext {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sessionId: string;

  @Column('json')
  context: Record<string, any>; // Current conversation context

  @Column('json', { nullable: true })
  userProfile: Record<string, any>; // User profile information

  @Column('json', { nullable: true })
  conversationHistory: any[]; // Recent conversation history

  @Column('json', { nullable: true })
  preferences: Record<string, any>; // User preferences

  @Column('json', { nullable: true })
  activeTasks: any[]; // Active tasks or goals

  @Column('json', { nullable: true })
  entities: Record<string, any>; // Extracted entities from conversation

  @Column('json', { nullable: true })
  intents: any[]; // Recognized intents

  @Column('text', { nullable: true })
  currentTopic: string;

  @Column('int', { default: 0 })
  contextVersion: number;

  @Column('boolean', { default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => ChatSession, (session) => session.id)
  @JoinColumn({ name: 'sessionId' })
  session: ChatSession;
}
