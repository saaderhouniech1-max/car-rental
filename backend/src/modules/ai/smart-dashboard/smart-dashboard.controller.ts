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
import { SmartDashboardService } from './smart-dashboard.service';

@ApiTags('Smart Dashboard')
@Controller('smart-dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SmartDashboardController {
  constructor(private readonly smartDashboardService: SmartDashboardService) {}

  @Get('data/:userId')
  @ApiOperation({ summary: 'الحصول على بيانات لوحة التحكم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على البيانات بنجاح' })
  async getDashboardData(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartDashboardService.generateDashboardData(userId);
  }

  @Post('widgets')
  @ApiOperation({ summary: 'إنشاء widget' })
  @ApiResponse({ status: 201, description: 'تم إنشاء الـ widget بنجاح' })
  async createWidget(
    @Body() widgetData: any,
    @Request() req: any,
  ) {
    return this.smartDashboardService.createWidget(widgetData);
  }

  @Get('widgets/:userId')
  @ApiOperation({ summary: 'الحصول على widgets المستخدم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الـ widgets بنجاح' })
  async getUserWidgets(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartDashboardService.getUserWidgets(userId);
  }

  @Post('alerts')
  @ApiOperation({ summary: 'إنشاء تنبيه' })
  @ApiResponse({ status: 201, description: 'تم إنشاء التنبيه بنجاح' })
  async createAlert(
    @Body() alertData: any,
    @Request() req: any,
  ) {
    return this.smartDashboardService.createAlert(alertData);
  }

  @Get('alerts/:userId')
  @ApiOperation({ summary: 'الحصول على تنبيهات المستخدم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التنبيهات بنجاح' })
  async getUserAlerts(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartDashboardService.getUserAlerts(userId);
  }

  @Get('metrics')
  @ApiOperation({ summary: 'الحصول على المقاييس' })
  @ApiResponse({ status: 200, description: 'تم الحصول على المقاييس بنجاح' })
  async getMetrics(@Request() req: any) {
    return this.smartDashboardService.getMetrics();
  }

  @Get('insights/:userId')
  @ApiOperation({ summary: 'الحصول على الرؤى الذكية' })
  @ApiResponse({ status: 200, description: 'تم الحصول على الرؤى بنجاح' })
  async getInsights(
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    return this.smartDashboardService.generateInsights();
  }

  @Get('analytics')
  @ApiOperation({ summary: 'تحليلات لوحة التحكم' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التحليلات بنجاح' })
  @Roles(UserRole.ADMIN)
  async getDashboardAnalytics(@Request() req: any) {
    return this.smartDashboardService.getDashboardAnalytics();
  }

  @Post('widgets/:widgetId/configure')
  @ApiOperation({ summary: 'تكوين widget' })
  @ApiResponse({ status: 200, description: 'تم تكوين الـ widget بنجاح' })
  async configureWidget(
    @Param('widgetId') widgetId: string,
    @Body() configuration: any,
    @Request() req: any,
  ) {
    return this.smartDashboardService.configureWidget(widgetId, configuration);
  }
}
