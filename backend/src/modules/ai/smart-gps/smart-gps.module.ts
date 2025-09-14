import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmartGPSService } from './smart-gps.service';
import { SmartGPSController } from './smart-gps.controller';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';
import { Route } from './entities/route.entity';
import { TrafficData } from './entities/traffic-data.entity';
import { LocationPoint } from './entities/location-point.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      Route,
      TrafficData,
      LocationPoint,
    ]),
  ],
  controllers: [SmartGPSController],
  providers: [SmartGPSService],
  exports: [SmartGPSService],
})
export class SmartGPSModule {}
