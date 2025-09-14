import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { Review } from '../../entities/review.entity';
import { Booking } from '../../entities/booking.entity';
import { User } from '../../entities/user.entity';
import { Car } from '../../entities/car.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Review, Booking, User, Car])
  ],
  controllers: [ReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService], // Export for use in other modules
})
export class ReviewsModule {}
