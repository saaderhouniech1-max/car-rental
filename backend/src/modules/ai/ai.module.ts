import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AIRecommendationService } from './ai-recommendation.service';
import { AIAssistantService } from './ai-assistant.service';
import { AIPredictionService } from './ai-prediction.service';
import { AIController } from './ai.controller';
import { User } from '../../entities/user.entity';
import { Car } from '../../entities/car.entity';
import { Booking } from '../../entities/booking.entity';
import { Review } from '../../entities/review.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Car, Booking, Review]),
  ],
  providers: [
    AIRecommendationService,
    AIAssistantService,
    AIPredictionService,
  ],
  controllers: [AIController],
  exports: [
    AIRecommendationService,
    AIAssistantService,
    AIPredictionService,
  ],
})
export class AIModule {}
