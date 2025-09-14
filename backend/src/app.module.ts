import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './modules/auth/auth.module';
import { CarsModule } from './modules/cars/cars.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AIModule } from './modules/ai/ai.module';
import { AdvancedMLModule } from './modules/ai/advanced-ml/advanced-ml.module';
import { AdvancedNLPModule } from './modules/ai/advanced-nlp/advanced-nlp.module';
import { SmartMobileModule } from './modules/ai/smart-mobile/smart-mobile.module';
import { SmartGPSModule } from './modules/ai/smart-gps/smart-gps.module';
import { AdvancedChatModule } from './modules/ai/advanced-chat/advanced-chat.module';
import { SmartDashboardModule } from './modules/ai/smart-dashboard/smart-dashboard.module';
import { getDatabaseConfig } from './config/database.config';
import { HealthController } from './health.controller';

// Import entities explicitly
import { User } from './entities/user.entity';
import { Car } from './entities/car.entity';
import { Booking } from './entities/booking.entity';
import { Payment } from './entities/payment.entity';
import { Review } from './entities/review.entity';
import { Maintenance } from './entities/maintenance.entity';
import { Notification } from './entities/notification.entity';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getDatabaseConfig,
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      Payment,
      Review,
      Maintenance,
      Notification,
    ]),

    // Feature modules
    AuthModule,
    CarsModule,
    BookingsModule,
    PaymentsModule,
    ReviewsModule,
    NotificationsModule,
    // AIModule, // Temporarily commented out due to dependency issues
    
    // Advanced AI Modules - Temporarily commented out due to dependency issues
    // AdvancedMLModule,
    // AdvancedNLPModule,
    // SmartMobileModule,
    // SmartGPSModule,
    // AdvancedChatModule,
    // SmartDashboardModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
