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
import { AdvancedNLPService } from './advanced-nlp.service';

@ApiTags('Advanced NLP')
@Controller('advanced-nlp')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdvancedNLPController {
  constructor(private readonly advancedNLPService: AdvancedNLPService) {}

  @Post('process-arabic')
  @ApiOperation({ summary: 'معالجة النص العربي' })
  @ApiResponse({ status: 200, description: 'تمت معالجة النص بنجاح' })
  async processArabicText(
    @Body() body: { text: string; userId: string },
    @Request() req: any,
  ) {
    return this.advancedNLPService.processArabicText(body.text, body.userId);
  }

  @Post('intent')
  @ApiOperation({ summary: 'التعرف على نية المستخدم' })
  @ApiResponse({ status: 200, description: 'تم التعرف على النية بنجاح' })
  async recognizeIntent(
    @Body() body: { text: string; userId: string },
    @Request() req: any,
  ) {
    return this.advancedNLPService.recognizeIntent(body.text, body.userId);
  }

  @Post('entities')
  @ApiOperation({ summary: 'استخراج الكيانات من النص' })
  @ApiResponse({ status: 200, description: 'تم استخراج الكيانات بنجاح' })
  async extractEntities(
    @Body() body: { text: string; userId: string },
    @Request() req: any,
  ) {
    return this.advancedNLPService.extractEntities(body.text, body.userId);
  }

  @Post('sentiment')
  @ApiOperation({ summary: 'تحليل المشاعر' })
  @ApiResponse({ status: 200, description: 'تم تحليل المشاعر بنجاح' })
  async analyzeSentiment(
    @Body() body: { text: string; userId: string },
    @Request() req: any,
  ) {
    return this.advancedNLPService.analyzeSentiment(body.text, body.userId);
  }

  @Post('response')
  @ApiOperation({ summary: 'توليد استجابة ذكية' })
  @ApiResponse({ status: 200, description: 'تم توليد الاستجابة بنجاح' })
  async generateResponse(
    @Body() body: { text: string; userId: string; context?: any },
    @Request() req: any,
  ) {
    const intent = await this.advancedNLPService.recognizeIntent(body.text, body.userId);
    const entities = await this.advancedNLPService.extractEntities(body.text, body.userId);
    return this.advancedNLPService.generateResponse(intent, entities, body.context);
  }

  @Get('models')
  @ApiOperation({ summary: 'الحصول على نماذج NLP' })
  @ApiResponse({ status: 200, description: 'تم الحصول على النماذج بنجاح' })
  @Roles(UserRole.ADMIN)
  async getNLPModels(@Request() req: any) {
    return this.advancedNLPService.getNLPModels();
  }

  @Get('conversations/:userId')
  @ApiOperation({ summary: 'الحصول على سجل المحادثات' })
  @ApiResponse({ status: 200, description: 'تم الحصول على سجل المحادثات بنجاح' })
  async getConversationLogs(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.advancedNLPService.getConversationLogs(userId);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'تحليلات NLP' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التحليلات بنجاح' })
  @Roles(UserRole.ADMIN)
  async getNLPAnalytics(@Request() req: any) {
    return this.advancedNLPService.getNLPAnalytics();
  }
}
