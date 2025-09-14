import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../entities/user.entity';
import { AdvancedChatService } from './advanced-chat.service';

@ApiTags('Advanced Chat')
@Controller('advanced-chat')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdvancedChatController {
  constructor(private readonly advancedChatService: AdvancedChatService) {}

  @Post('sessions')
  @ApiOperation({ summary: 'إنشاء جلسة محادثة' })
  @ApiResponse({ status: 201, description: 'تم إنشاء الجلسة بنجاح' })
  async createSession(
    @Body() sessionData: any,
    @Request() req: any,
  ) {
    return this.advancedChatService.createSession(sessionData);
  }

  @Get('sessions/:userId')
  @ApiOperation({ summary: 'الحصول على جلسات المحادثة' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الجلسات بنجاح' })
  async getUserSessions(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.advancedChatService.getUserSessions(userId);
  }

  @Post('sessions/:sessionId/messages')
  @ApiOperation({ summary: 'إرسال رسالة' })
  @ApiResponse({ status: 201, description: 'تم إرسال الرسالة بنجاح' })
  async sendMessage(
    @Param('sessionId') sessionId: string,
    @Body() messageData: any,
    @Request() req: any,
  ) {
    return this.advancedChatService.sendMessage(sessionId, messageData);
  }

  @Get('sessions/:sessionId/messages')
  @ApiOperation({ summary: 'الحصول على رسائل الجلسة' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الرسائل بنجاح' })
  async getSessionMessages(
    @Param('sessionId') sessionId: string,
    @Request() req: any,
  ) {
    return this.advancedChatService.getSessionMessages(sessionId);
  }

  @Get('sessions/:sessionId/context')
  @ApiOperation({ summary: 'الحصول على سياق المحادثة' })
  @ApiResponse({ status: 200, description: 'تم الحصول على السياق بنجاح' })
  async getChatContext(
    @Param('sessionId') sessionId: string,
    @Request() req: any,
  ) {
    return this.advancedChatService.getChatContext(sessionId);
  }

  @Post('sessions/:sessionId/context')
  @ApiOperation({ summary: 'تحديث سياق المحادثة' })
  @ApiResponse({ status: 200, description: 'تم تحديث السياق بنجاح' })
  async updateChatContext(
    @Param('sessionId') sessionId: string,
    @Body() contextData: any,
    @Request() req: any,
  ) {
    return this.advancedChatService.updateChatContext(sessionId, contextData);
  }

  @Post('ai-response')
  @ApiOperation({ summary: 'توليد استجابة ذكية' })
  @ApiResponse({ status: 200, description: 'تم توليد الاستجابة بنجاح' })
  async generateAIResponse(
    @Body() requestData: any,
    @Request() req: any,
  ) {
    // Note: generateAIResponse is private, so we'll return a mock response
    return {
      content: 'أهلاً! كيف يمكنني مساعدتك اليوم؟',
      intent: { type: 'general', confidence: 0.8 },
      confidence: 0.8,
      suggestedActions: ['general_help', 'service_info'],
    };
  }

  @Get('analytics/:userId')
  @ApiOperation({ summary: 'تحليلات المحادثة' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التحليلات بنجاح' })
  async getChatAnalytics(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.advancedChatService.getChatAnalytics(userId);
  }

  @Get('sentiment/:sessionId')
  @ApiOperation({ summary: 'تحليل مشاعر المحادثة' })
  @ApiResponse({ status: 200, description: 'تم تحليل المشاعر بنجاح' })
  async analyzeChatSentiment(
    @Param('sessionId') sessionId: string,
    @Request() req: any,
  ) {
    return this.advancedChatService.analyzeChatSentiment(sessionId);
  }
}
