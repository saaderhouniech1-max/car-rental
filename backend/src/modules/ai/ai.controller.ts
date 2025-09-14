import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { AIRecommendationService, UserPreferences } from './ai-recommendation.service';
import { AIAssistantService, AIQuery, TripPlan } from './ai-assistant.service';
import { AIPredictionService } from './ai-prediction.service';
import { UserRole } from '../../entities/user.entity';

@ApiTags('AI Services')
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AIController {
  constructor(
    private readonly aiRecommendationService: AIRecommendationService,
    private readonly aiAssistantService: AIAssistantService,
    private readonly aiPredictionService: AIPredictionService,
  ) {}

  @Post('recommendations')
  @ApiOperation({ summary: 'الحصول على توصيات السيارات الذكية' })
  @ApiResponse({ status: 200, description: 'تم الحصول على التوصيات بنجاح' })
  async getCarRecommendations(
    @Request() req,
    @Body() preferences: UserPreferences,
  ) {
    return this.aiRecommendationService.recommendCars(req.user.id, preferences);
  }

  @Get('predictions/demand/:carId')
  @ApiOperation({ summary: 'التنبؤ بالطلب على السيارة' })
  @ApiResponse({ status: 200, description: 'تم التنبؤ بالطلب بنجاح' })
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async getDemandPrediction(
    @Param('carId') carId: string,
    @Query('days') days: number = 30,
  ) {
    const dateRange = {
      start: new Date(),
      end: new Date(),
    };
    dateRange.end.setDate(dateRange.end.getDate() + days);
    
    return this.aiPredictionService.forecastDemand(carId, days);
  }

  @Get('predictions/revenue')
  @ApiOperation({ summary: 'التنبؤ بالإيرادات المستقبلية' })
  @ApiResponse({ status: 200, description: 'تم التنبؤ بالإيرادات بنجاح' })
  @Roles(UserRole.ADMIN)
  async getRevenuePrediction(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    const dateRange = {
      start: new Date(startDate),
      end: new Date(endDate),
    };
    
    return this.aiPredictionService.predictRevenue(dateRange);
  }

  @Get('optimization/pricing/:carId')
  @ApiOperation({ summary: 'تحسين أسعار السيارات' })
  @ApiResponse({ status: 200, description: 'تم تحسين الأسعار بنجاح' })
  @Roles(UserRole.ADMIN)
  async getPriceOptimization(@Param('carId') carId: string) {
    return this.aiPredictionService.optimizePricing(carId);
  }

  @Get('predictions/maintenance/:carId')
  @ApiOperation({ summary: 'التنبؤ بمواعيد الصيانة' })
  @ApiResponse({ status: 200, description: 'تم التنبؤ بمواعيد الصيانة بنجاح' })
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async getMaintenancePrediction(@Param('carId') carId: string) {
    return this.aiPredictionService.predictMaintenance(carId);
  }

  @Post('assistant/query')
  @ApiOperation({ summary: 'التواصل مع المساعد الذكي' })
  @ApiResponse({ status: 200, description: 'تم معالجة الاستعلام بنجاح' })
  async processAIQuery(
    @Request() req,
    @Body() query: AIQuery,
  ) {
    query.userId = req.user.id;
    return this.aiAssistantService.processQuery(query);
  }

  @Post('assistant/trip-planning')
  @ApiOperation({ summary: 'تخطيط رحلة ذكي' })
  @ApiResponse({ status: 200, description: 'تم تخطيط الرحلة بنجاح' })
  async planTrip(
    @Body() tripData: {
      destination: string;
      startDate: string;
      endDate: string;
    },
  ): Promise<TripPlan> {
    const dates = {
      start: new Date(tripData.startDate),
      end: new Date(tripData.endDate),
    };
    
    return this.aiAssistantService.planTrip(tripData.destination, dates);
  }

  @Get('analytics/user-preferences')
  @ApiOperation({ summary: 'تحليل تفضيلات المستخدم' })
  @ApiResponse({ status: 200, description: 'تم تحليل التفضيلات بنجاح' })
  async getUserPreferences(@Request() req) {
    // الحصول على تاريخ المستخدم وتحليل التفضيلات
    const userHistory = await this.aiRecommendationService['getUserBookingHistory'](req.user.id);
    const preferences = await this.aiRecommendationService['analyzeUserPreferences'](userHistory);
    
    return {
      userId: req.user.id,
      preferences,
      analysisDate: new Date(),
    };
  }

  @Get('analytics/market-insights')
  @ApiOperation({ summary: 'رؤى السوق والتحليلات' })
  @ApiResponse({ status: 200, description: 'تم الحصول على رؤى السوق بنجاح' })
  @Roles(UserRole.ADMIN)
  async getMarketInsights() {
    // تحليل شامل للسوق
    const insights = {
      totalCars: await this.getTotalCars(),
      totalBookings: await this.getTotalBookings(),
      averageRating: await this.getAverageRating(),
      popularBrands: await this.getPopularBrands(),
      revenueTrends: await this.getRevenueTrends(),
      seasonalityAnalysis: await this.getSeasonalityAnalysis(),
    };
    
    return insights;
  }

  @Get('assistant/help')
  @ApiOperation({ summary: 'الحصول على المساعدة الذكية' })
  @ApiResponse({ status: 200, description: 'تم الحصول على المساعدة بنجاح' })
  async getHelp() {
    return this.aiAssistantService.processQuery({
      text: 'مساعدة',
    });
  }

  // Helper methods for analytics
  private async getTotalCars(): Promise<number> {
    // Implementation would use repository
    return 5; // Placeholder
  }

  private async getTotalBookings(): Promise<number> {
    // Implementation would use repository
    return 3; // Placeholder
  }

  private async getAverageRating(): Promise<number> {
    // Implementation would use repository
    return 4.5; // Placeholder
  }

  private async getPopularBrands(): Promise<string[]> {
    // Implementation would use repository
    return ['Toyota', 'Honda', 'BMW']; // Placeholder
  }

  private async getRevenueTrends(): Promise<any> {
    // Implementation would use repository
    return {
      currentMonth: 15000,
      previousMonth: 12000,
      growth: 25,
    };
  }

  private async getSeasonalityAnalysis(): Promise<any> {
    // Implementation would use repository
    return {
      peakSeason: 'July-August',
      lowSeason: 'January-February',
      seasonalFactor: 1.3,
    };
  }
}
