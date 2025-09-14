import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ChatSession } from './chat-session.entity';

export enum MessageType {
  USER = 'user',
  SYSTEM = 'system',
  AI = 'ai',
  AGENT = 'agent',
}

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
}

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sessionId: string;

  @Column('text')
  content: string;

  @Column({
    type: 'enum',
    enum: MessageType,
  })
  type: MessageType;

  @Column({
    type: 'enum',
    enum: MessageStatus,
    default: MessageStatus.SENT,
  })
  status: MessageStatus;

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

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @Column('text', { nullable: true })
  language: string;

  @Column('boolean', { default: false })
  isEdited: boolean;

  @Column('timestamp', { nullable: true })
  editedAt: Date;

  @Column('text', { nullable: true })
  replyTo: string; // ID of message this is replying to

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => ChatSession, (session) => session.messages)
  @JoinColumn({ name: 'sessionId' })
  session: ChatSession;
}
