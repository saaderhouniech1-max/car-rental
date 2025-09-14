import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingDto, BookingSearchDto, BookingAvailabilityDto, BookingCancelDto } from './dto/booking.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@ApiTags('Bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiResponse({ status: 201, description: 'Booking created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid booking data or car not available' })
  @ApiResponse({ status: 404, description: 'Car not found' })
  async create(@Body() createBookingDto: CreateBookingDto, @Request() req) {
    return await this.bookingsService.create(createBookingDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all bookings with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Bookings retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'user_id', required: false, type: String })
  @ApiQuery({ name: 'car_id', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'] })
  @ApiQuery({ name: 'payment_status', required: false, enum: ['pending', 'paid', 'failed', 'refunded'] })
  async findAll(@Query() searchDto: BookingSearchDto, @Request() req) {
    return await this.bookingsService.findAll(searchDto, req.user.role, req.user.id);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get booking statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStatistics(@Request() req) {
    return await this.bookingsService.getBookingStatistics(req.user.role, req.user.id);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming bookings for the current user' })
  @ApiResponse({ status: 200, description: 'Upcoming bookings retrieved successfully' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getUpcomingBookings(@Query('limit') limit: number = 5, @Request() req) {
    return await this.bookingsService.getUpcomingBookings(req.user.id, limit);
  }

  @Get('past')
  @ApiOperation({ summary: 'Get past bookings for the current user' })
  @ApiResponse({ status: 200, description: 'Past bookings retrieved successfully' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getPastBookings(@Query('limit') limit: number = 10, @Request() req) {
    return await this.bookingsService.getPastBookings(req.user.id, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific booking by ID' })
  @ApiResponse({ status: 200, description: 'Booking retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async findOne(@Param('id') id: string, @Request() req) {
    return await this.bookingsService.findOne(id, req.user.role, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a booking' })
  @ApiResponse({ status: 200, description: 'Booking updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid update data or car not available' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async update(
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
    @Request() req
  ) {
    return await this.bookingsService.update(id, updateBookingDto, req.user.role, req.user.id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiResponse({ status: 200, description: 'Booking cancelled successfully' })
  @ApiResponse({ status: 400, description: 'Booking cannot be cancelled' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async cancel(
    @Param('id') id: string,
    @Body() cancelDto: BookingCancelDto,
    @Request() req
  ) {
    return await this.bookingsService.cancel(id, cancelDto, req.user.role, req.user.id);
  }

  @Post('availability')
  @ApiOperation({ summary: 'Check car availability for specific dates' })
  @ApiResponse({ status: 200, description: 'Availability check completed' })
  @ApiResponse({ status: 404, description: 'Car not found' })
  async checkAvailability(@Body() availabilityDto: BookingAvailabilityDto) {
    return await this.bookingsService.checkAvailability(availabilityDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Delete a booking (Admin/Moderator only)' })
  @ApiResponse({ status: 200, description: 'Booking deleted successfully' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async remove(@Param('id') id: string) {
    // TODO: Implement soft delete or hard delete based on business requirements
    throw new Error('Delete functionality not implemented yet');
  }

  @Get('admin/all')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get all bookings for admin/moderator view' })
  @ApiResponse({ status: 200, description: 'All bookings retrieved successfully' })
  async getAllBookings(@Query() searchDto: BookingSearchDto, @Request() req) {
    return await this.bookingsService.findAll(searchDto, req.user.role);
  }

  @Get('admin/statistics')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get comprehensive booking statistics for admin' })
  @ApiResponse({ status: 200, description: 'Admin statistics retrieved successfully' })
  async getAdminStatistics(@Request() req) {
    return await this.bookingsService.getBookingStatistics(req.user.role);
  }
}
