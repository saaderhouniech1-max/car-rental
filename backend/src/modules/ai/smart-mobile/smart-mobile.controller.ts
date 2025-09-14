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
import { SmartMobileService } from './smart-mobile.service';

@ApiTags('Smart Mobile')
@Controller('smart-mobile')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SmartMobileController {
  constructor(private readonly smartMobileService: SmartMobileService) {}

  @Post('sessions')
  @ApiOperation({ summary: 'إنشاء جلسة موبايل' })
  @ApiResponse({ status: 201, description: 'تم إنشاء الجلسة بنجاح' })
  async createSession(
    @Body() sessionData: any,
    @Request() req: any,
  ) {
    return this.smartMobileService.createSession(sessionData);
  }

  @Get('sessions/:userId')
  @ApiOperation({ summary: 'الحصول على جلسات المستخدم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الجلسات بنجاح' })
  async getUserSessions(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartMobileService.getUserSessions(userId);
  }

  @Post('location')
  @ApiOperation({ summary: 'تحديث موقع المستخدم' })
  @ApiResponse({ status: 200, description: 'تم تحديث الموقع بنجاح' })
  async updateUserLocation(
    @Body() locationData: any,
    @Request() req: any,
  ) {
    const { userId, latitude, longitude, accuracy } = locationData;
    return this.smartMobileService.updateUserLocation(userId, latitude, longitude, accuracy);
  }

  @Get('location/:userId')
  @ApiOperation({ summary: 'الحصول على موقع المستخدم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الموقع بنجاح' })
  async getUserLocation(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartMobileService.getUserLocation(userId);
  }

  @Post('notifications')
  @ApiOperation({ summary: 'إرسال إشعار' })
  @ApiResponse({ status: 201, description: 'تم إرسال الإشعار بنجاح' })
  async sendNotification(
    @Body() notificationData: any,
    @Request() req: any,
  ) {
    const { userId, type, title, body, data } = notificationData;
    return this.smartMobileService.sendNotification(userId, type, title, body, data);
  }

  @Get('notifications/:userId')
  @ApiOperation({ summary: 'الحصول على إشعارات المستخدم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الإشعارات بنجاح' })
  async getUserNotifications(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartMobileService.getUserNotifications(userId);
  }

  @Get('recommendations/:userId')
  @ApiOperation({ summary: 'توصيات موبايل مخصصة' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التوصيات بنجاح' })
  async getMobileRecommendations(
    @Param('userId') userId: string,
    @Query('limit') limit: number = 10,
    @Request() req: any,
  ) {
    return this.smartMobileService.getMobileRecommendations(userId, limit);
  }

  @Get('analytics/:userId')
  @ApiOperation({ summary: 'تحليلات الموبايل' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التحليلات بنجاح' })
  async getMobileAnalytics(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartMobileService.getMobileAnalytics(userId);
  }
}
