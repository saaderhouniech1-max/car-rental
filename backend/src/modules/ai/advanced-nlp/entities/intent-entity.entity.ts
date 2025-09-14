import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum IntentType {
  CAR_SEARCH = 'car_search',
  BOOKING = 'booking',
  PRICING = 'pricing',
  SUPPORT = 'support',
  REVIEW = 'review',
  CANCELLATION = 'cancellation',
  GENERAL = 'general',
}

export enum EntityType {
  CAR_TYPE = 'car_type',
  LOCATION = 'location',
  DATE = 'date',
  PRICE = 'price',
  DURATION = 'duration',
  PERSON = 'person',
  ORGANIZATION = 'organization',
}

@Entity('intent_entities')
export class IntentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: IntentType,
  })
  intentType: IntentType;

  @Column({
    type: 'enum',
    enum: EntityType,
  })
  entityType: EntityType;

  @Column('text')
  patterns: string; // JSON array of text patterns

  @Column('text')
  responses: string; // JSON array of possible responses

  @Column('json', { nullable: true })
  synonyms: Record<string, string[]>; // Entity synonyms

  @Column('json', { nullable: true })
  context: Record<string, any>; // Context requirements

  @Column('float', { default: 0 })
  confidence: number;

  @Column('boolean', { default: true })
  isActive: boolean;

  @Column('text', { nullable: true })
  language: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
