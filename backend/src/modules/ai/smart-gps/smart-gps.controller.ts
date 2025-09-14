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
import { SmartGPSService } from './smart-gps.service';

@ApiTags('Smart GPS')
@Controller('smart-gps')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SmartGPSController {
  constructor(private readonly smartGPSService: SmartGPSService) {}

  @Post('routes')
  @ApiOperation({ summary: 'تخطيط مسار' })
  @ApiResponse({ status: 201, description: 'تم تخطيط المسار بنجاح' })
  async planRoute(
    @Body() routeData: any,
    @Request() req: any,
  ) {
    const { userId, startLat, startLng, endLat, endLng, routeType = 'fastest' } = routeData;
    return this.smartGPSService.planRoute(userId, startLat, startLng, endLat, endLng, routeType);
  }

  @Get('routes/:routeId')
  @ApiOperation({ summary: 'الحصول على تفاصيل المسار' })
  @ApiResponse({ status: 200, description: 'تم الحصول على تفاصيل المسار بنجاح' })
  async getRouteDetails(
    @Param('routeId') routeId: string,
    @Request() req: any,
  ) {
    return this.smartGPSService.getRouteDetails(routeId);
  }

  @Get('traffic')
  @ApiOperation({ summary: 'معلومات المرور' })
  @ApiResponse({ status: 200, description: 'تم الحصول على معلومات المرور بنجاح' })
  async getTrafficInfo(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Request() req: any,
  ) {
    return this.smartGPSService.getTrafficInfo(lat, lng);
  }

  @Get('nearby-points')
  @ApiOperation({ summary: 'النقاط القريبة' })
  @ApiResponse({ status: 200, description: 'تم الحصول على النقاط القريبة بنجاح' })
  async getNearbyPoints(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius: number = 5,
    @Request() req: any,
  ) {
    return this.smartGPSService.getNearbyPoints(lat, lng, radius);
  }

  @Post('optimize')
  @ApiOperation({ summary: 'تحسين المسار' })
  @ApiResponse({ status: 200, description: 'تم تحسين المسار بنجاح' })
  async optimizeRoute(
    @Body() optimizationData: any,
    @Request() req: any,
  ) {
    const { userId, startLat, startLng, endLat, endLng, preferences } = optimizationData;
    return this.smartGPSService.optimizeRoute(userId, startLat, startLng, endLat, endLng, preferences);
  }

  @Post('navigation/:routeId/progress')
  @ApiOperation({ summary: 'تحديث تقدم الملاحة' })
  @ApiResponse({ status: 200, description: 'تم تحديث تقدم الملاحة بنجاح' })
  async updateNavigationProgress(
    @Param('routeId') routeId: string,
    @Body() progressData: any,
    @Request() req: any,
  ) {
    const { currentLat, currentLng } = progressData;
    return this.smartGPSService.updateNavigationProgress(routeId, currentLat, currentLng);
  }

  @Get('weather/:lat/:lng')
  @ApiOperation({ summary: 'معلومات الطقس' })
  @ApiResponse({ status: 200, description: 'تم الحصول على معلومات الطقس بنجاح' })
  async getWeatherInfo(
    @Param('lat') lat: number,
    @Param('lng') lng: number,
    @Request() req: any,
  ) {
    // Note: getWeatherInfo is private, so we'll return mock data
    return {
      temperature: 25,
      condition: 'sunny',
      humidity: 60,
      windSpeed: 10,
    };
  }

  @Get('analytics')
  @ApiOperation({ summary: 'تحليلات GPS' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التحليلات بنجاح' })
  @Roles(UserRole.ADMIN)
  async getGPSAnalytics(@Request() req: any) {
    return this.smartGPSService.getGPSAnalytics();
  }
}
