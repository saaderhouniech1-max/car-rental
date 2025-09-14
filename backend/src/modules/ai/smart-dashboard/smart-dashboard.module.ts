import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmartDashboardService } from './smart-dashboard.service';
import { SmartDashboardController } from './smart-dashboard.controller';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';
import { DashboardWidget } from './entities/dashboard-widget.entity';
import { DashboardMetric } from './entities/dashboard-metric.entity';
import { DashboardAlert } from './entities/dashboard-alert.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      DashboardWidget,
      DashboardMetric,
      DashboardAlert,
    ]),
  ],
  controllers: [SmartDashboardController],
  providers: [SmartDashboardService],
  exports: [SmartDashboardService],
})
export class SmartDashboardModule {}
