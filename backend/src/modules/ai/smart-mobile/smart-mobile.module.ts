import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmartMobileService } from './smart-mobile.service';
import { SmartMobileController } from './smart-mobile.controller';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';
import { Review } from '../../../entities/review.entity';
import { MobileSession } from './entities/mobile-session.entity';
import { PushNotification } from './entities/push-notification.entity';
import { LocationTracking } from './entities/location-tracking.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      Review,
      MobileSession,
      PushNotification,
      LocationTracking,
    ]),
  ],
  controllers: [SmartMobileController],
  providers: [SmartMobileService],
  exports: [SmartMobileService],
})
export class SmartMobileModule {}
