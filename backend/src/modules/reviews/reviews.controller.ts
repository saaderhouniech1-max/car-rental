import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto, UpdateReviewDto, ReviewSearchDto } from './dto/review.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@ApiTags('Reviews')
@Controller('reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review' })
  @ApiResponse({ status: 201, description: 'Review created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid review data or booking not completed' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async create(@Body() createReviewDto: CreateReviewDto, @Request() req) {
    return await this.reviewsService.create(createReviewDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reviews with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Reviews retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'car_id', required: false, type: String })
  @ApiQuery({ name: 'reviewer_id', required: false, type: String })
  @ApiQuery({ name: 'rating', required: false, type: Number })
  async findAll(@Query() searchDto: ReviewSearchDto, @Request() req) {
    return await this.reviewsService.findAll(searchDto, req.user.role, req.user.id);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get review statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStatistics(@Request() req) {
    return await this.reviewsService.getReviewStatistics(req.user.role, req.user.id);
  }

  @Get('car/:carId')
  @ApiOperation({ summary: 'Get all reviews for a specific car' })
  @ApiResponse({ status: 200, description: 'Car reviews retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getCarReviews(
    @Param('carId') carId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.reviewsService.getCarReviews(carId, page, limit);
  }

  @Get('car/:carId/stats')
  @ApiOperation({ summary: 'Get rating statistics for a specific car' })
  @ApiResponse({ status: 200, description: 'Car rating statistics retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Car not found' })
  async getCarRatingStats(@Param('carId') carId: string) {
    return await this.reviewsService.getCarRatingStats(carId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all reviews by a specific user' })
  @ApiResponse({ status: 200, description: 'User reviews retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getUserReviews(
    @Param('userId') userId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.reviewsService.getUserReviews(userId, page, limit);
  }

  @Get('my-reviews')
  @ApiOperation({ summary: 'Get current user reviews' })
  @ApiResponse({ status: 200, description: 'User reviews retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getMyReviews(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Request() req
  ) {
    return await this.reviewsService.getUserReviews(req.user.id, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific review by ID' })
  @ApiResponse({ status: 200, description: 'Review retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async findOne(@Param('id') id: string, @Request() req) {
    return await this.reviewsService.findOne(id, req.user.role, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a review' })
  @ApiResponse({ status: 200, description: 'Review updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid update data' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async update(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Request() req
  ) {
    return await this.reviewsService.update(id, updateReviewDto, req.user.role, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review' })
  @ApiResponse({ status: 200, description: 'Review deleted successfully' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.reviewsService.remove(id, req.user.role, req.user.id);
    return { message: 'Review deleted successfully' };
  }

  @Get('admin/all')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get all reviews for admin/moderator view' })
  @ApiResponse({ status: 200, description: 'All reviews retrieved successfully' })
  async getAllReviews(@Query() searchDto: ReviewSearchDto, @Request() req) {
    return await this.reviewsService.findAll(searchDto, req.user.role);
  }

  @Get('admin/statistics')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get comprehensive review statistics for admin' })
  @ApiResponse({ status: 200, description: 'Admin statistics retrieved successfully' })
  async getAdminStatistics(@Request() req) {
    return await this.reviewsService.getReviewStatistics(req.user.role);
  }
}
