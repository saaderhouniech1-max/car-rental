import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../entities/user.entity';
import { AdvancedMLService } from './advanced-ml.service';
import { MLModel, ModelType } from './entities/ml-model.entity';

@ApiTags('Advanced ML')
@Controller('api/advanced-ml')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdvancedMLController {
  constructor(private readonly advancedMLService: AdvancedMLService) {}

  // Model Management Endpoints
  @Post('models')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new ML model' })
  @ApiResponse({ status: 201, description: 'Model created successfully' })
  async createModel(@Body() modelData: Partial<MLModel>) {
    return await this.advancedMLService.createModel(modelData);
  }

  @Get('models')
  @ApiOperation({ summary: 'Get all active ML models' })
  @ApiResponse({ status: 200, description: 'Active models retrieved successfully' })
  async getActiveModels() {
    return await this.advancedMLService.getActiveModels();
  }

  @Get('models/:id')
  @ApiOperation({ summary: 'Get ML model by ID' })
  @ApiResponse({ status: 200, description: 'Model retrieved successfully' })
  async getModelById(@Param('id') id: string) {
    return await this.advancedMLService.getModelById(id);
  }

  @Put('models/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update ML model' })
  @ApiResponse({ status: 200, description: 'Model updated successfully' })
  async updateModel(
    @Param('id') id: string,
    @Body() updateData: Partial<MLModel>,
  ) {
    return await this.advancedMLService.updateModel(id, updateData);
  }

  // Recommendation System Endpoints
  @Get('recommendations/:userId')
  @ApiOperation({ summary: 'Get car recommendations for user' })
  @ApiResponse({ status: 200, description: 'Recommendations generated successfully' })
  async getCarRecommendations(
    @Param('userId') userId: string,
    @Query('limit') limit: number = 10,
  ) {
    return await this.advancedMLService.getCarRecommendations(userId, limit);
  }

  // Demand Prediction Endpoints
  @Get('demand-prediction/:carId')
  @ApiOperation({ summary: 'Predict car demand' })
  @ApiResponse({ status: 200, description: 'Demand prediction generated successfully' })
  async predictCarDemand(
    @Param('carId') carId: string,
    @Query('days') days: number = 30,
  ) {
    return await this.advancedMLService.predictCarDemand(carId, days);
  }

  // Dynamic Pricing Endpoints
  @Get('dynamic-pricing/:carId')
  @ApiOperation({ summary: 'Calculate dynamic price for car' })
  @ApiResponse({ status: 200, description: 'Dynamic price calculated successfully' })
  async calculateDynamicPrice(
    @Param('carId') carId: string,
    @Query('date') date: string,
  ) {
    return await this.advancedMLService.calculateDynamicPrice(carId, date);
  }

  // Batch Operations
  @Post('batch/recommendations')
  @ApiOperation({ summary: 'Get recommendations for multiple users' })
  @ApiResponse({ status: 200, description: 'Batch recommendations generated successfully' })
  async getBatchRecommendations(@Body() userIds: string[]) {
    const results = [];
    for (const userId of userIds) {
      try {
        const recommendations = await this.advancedMLService.getCarRecommendations(userId, 5);
        results.push({ userId, recommendations, success: true });
      } catch (error) {
        results.push({ userId, error: error.message, success: false });
      }
    }
    return results;
  }

  @Post('batch/demand-prediction')
  @ApiOperation({ summary: 'Predict demand for multiple cars' })
  @ApiResponse({ status: 200, description: 'Batch demand predictions generated successfully' })
  async getBatchDemandPredictions(@Body() carIds: string[]) {
    const results = [];
    for (const carId of carIds) {
      try {
        const prediction = await this.advancedMLService.predictCarDemand(carId, 30);
        results.push({ carId, prediction, success: true });
      } catch (error) {
        results.push({ carId, error: error.message, success: false });
      }
    }
    return results;
  }

  // Health Check
  @Get('health')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check ML system health' })
  @ApiResponse({ status: 200, description: 'ML system is healthy' })
  async healthCheck() {
    const activeModels = await this.advancedMLService.getActiveModels();
    return {
      status: 'healthy',
      activeModels: activeModels.length,
      timestamp: new Date().toISOString(),
    };
  }
}
