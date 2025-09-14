import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdvancedNLPService } from './advanced-nlp.service';
import { AdvancedNLPController } from './advanced-nlp.controller';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';
import { Review } from '../../../entities/review.entity';
import { NLPModel } from './entities/nlp-model.entity';
import { ConversationLog } from './entities/conversation-log.entity';
import { IntentEntity } from './entities/intent-entity.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      Review,
      NLPModel,
      ConversationLog,
      IntentEntity,
    ]),
  ],
  controllers: [AdvancedNLPController],
  providers: [AdvancedNLPService],
  exports: [AdvancedNLPService],
})
export class AdvancedNLPModule {}
