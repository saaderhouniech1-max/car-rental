import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdvancedChatService } from './advanced-chat.service';
import { AdvancedChatController } from './advanced-chat.controller';
import { User } from '../../../entities/user.entity';
import { Car } from '../../../entities/car.entity';
import { Booking } from '../../../entities/booking.entity';
import { ChatSession } from './entities/chat-session.entity';
import { ChatMessage } from './entities/chat-message.entity';
import { ChatContext } from './entities/chat-context.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Car,
      Booking,
      ChatSession,
      ChatMessage,
      ChatContext,
    ]),
  ],
  controllers: [AdvancedChatController],
  providers: [AdvancedChatService],
  exports: [AdvancedChatService],
})
export class AdvancedChatModule {}
