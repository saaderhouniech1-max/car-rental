import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { NotificationEventsService } from './notification.events';
import { Notification } from '../../entities/notification.entity';
import { User } from '../../entities/user.entity';
import { FirebaseService } from './firebase.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, User])
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationsService, 
    FirebaseService,
    NotificationEventsService
  ],
  exports: [
    NotificationsService, 
    FirebaseService,
    NotificationEventsService
  ], // Export for use in other modules
})
export class NotificationsModule {}
