import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

import { CarsService } from './cars.service';
import { CreateCarDto, UpdateCarDto, CarSearchDto } from './dto/car.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@ApiTags('Cars')
@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new car' })
  @ApiResponse({ status: 201, description: 'Car created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - validation error' })
  async create(@Body() createCarDto: CreateCarDto, @Request() req) {
    return this.carsService.create(createCarDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Search and filter cars' })
  @ApiResponse({ status: 200, description: 'Cars retrieved successfully' })
  async findAll(@Query() searchDto: CarSearchDto) {
    return this.carsService.findAll(searchDto);
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular cars' })
  @ApiResponse({ status: 200, description: 'Popular cars retrieved successfully' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of cars to return' })
  async getPopularCars(@Query('limit') limit: number = 10) {
    return this.carsService.getPopularCars(limit);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get car statistics' })
  @ApiResponse({ status: 200, description: 'Car statistics retrieved successfully' })
  async getCarStats(@Request() req) {
    return this.carsService.getCarStats(req.user.id);
  }

  @Get('my-cars')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user cars' })
  @ApiResponse({ status: 200, description: 'User cars retrieved successfully' })
  async getMyCars(@Request() req) {
    return this.carsService.findByOwner(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get car by ID' })
  @ApiResponse({ status: 200, description: 'Car retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Car not found' })
  async findOne(@Param('id') id: string) {
    return this.carsService.findOne(id);
  }

  @Get(':id/availability')
  @ApiOperation({ summary: 'Check car availability for specific dates' })
  @ApiResponse({ status: 200, description: 'Availability checked successfully' })
  @ApiQuery({ name: 'startDate', required: true, type: Date })
  @ApiQuery({ name: 'endDate', required: true, type: Date })
  async checkAvailability(
    @Param('id') id: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    const isAvailable = await this.carsService.checkAvailability(
      id,
      new Date(startDate),
      new Date(endDate),
    );
    return { available: isAvailable };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update car' })
  @ApiResponse({ status: 200, description: 'Car updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your car' })
  @ApiResponse({ status: 404, description: 'Car not found' })
  async update(
    @Param('id') id: string,
    @Body() updateCarDto: UpdateCarDto,
    @Request() req,
  ) {
    return this.carsService.update(id, updateCarDto, req.user.id, req.user.role);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete car' })
  @ApiResponse({ status: 200, description: 'Car deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your car' })
  @ApiResponse({ status: 404, description: 'Car not found' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.carsService.remove(id, req.user.id, req.user.role);
    return { message: 'Car deleted successfully' };
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update car status (Admin only)' })
  @ApiResponse({ status: 200, description: 'Car status updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.carsService.updateCarStatus(id, status as any);
  }
}
