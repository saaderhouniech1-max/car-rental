import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../../../entities/user.entity';
import { ChatMessage } from './chat-message.entity';

export enum SessionStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  ENDED = 'ended',
  ARCHIVED = 'archived',
}

export enum ChatType {
  CUSTOMER_SUPPORT = 'customer_support',
  BOOKING_ASSISTANT = 'booking_assistant',
  GENERAL_INQUIRY = 'general_inquiry',
  TECHNICAL_SUPPORT = 'technical_support',
  FEEDBACK = 'feedback',
}

@Entity('chat_sessions')
export class ChatSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({
    type: 'enum',
    enum: ChatType,
    default: ChatType.GENERAL_INQUIRY,
  })
  type: ChatType;

  @Column({
    type: 'enum',
    enum: SessionStatus,
    default: SessionStatus.ACTIVE,
  })
  status: SessionStatus;

  @Column('text', { nullable: true })
  title: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @Column('timestamp', { nullable: true })
  lastActivityAt: Date;

  @Column('int', { default: 0 })
  messageCount: number;

  @Column('float', { default: 0 })
  averageResponseTime: number;

  @Column('json', { nullable: true })
  userPreferences: Record<string, any>;

  @Column('text', { nullable: true })
  assignedAgent: string;

  @Column('int', { default: 0 })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToMany(() => ChatMessage, (message) => message.session)
  messages: ChatMessage[];
}
