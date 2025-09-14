import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdvancedMLService } from './advanced-ml.service';
import { AdvancedMLController } from './advanced-ml.controller';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';
import { Review } from '../../../entities/review.entity';
import { MLModel } from './entities/ml-model.entity';
import { PredictionLog } from './entities/prediction-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      Review,
      MLModel,
      PredictionLog,
    ]),
  ],
  controllers: [AdvancedMLController],
  providers: [AdvancedMLService],
  exports: [AdvancedMLService],
})
export class AdvancedMLModule {}
