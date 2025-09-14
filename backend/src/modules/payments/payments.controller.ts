import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, UpdatePaymentDto, PaymentSearchDto, RefundPaymentDto, PaymentIntentDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({ status: 201, description: 'Payment created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid payment data or booking already paid' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async create(@Body() createPaymentDto: CreatePaymentDto, @Request() req) {
    return await this.paymentsService.create(createPaymentDto, req.user.id);
  }

  @Post('payment-intent')
  @ApiOperation({ summary: 'Create a payment intent for Stripe' })
  @ApiResponse({ status: 201, description: 'Payment intent created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid booking data or booking already paid' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async createPaymentIntent(@Body() paymentIntentDto: PaymentIntentDto, @Request() req) {
    return await this.paymentsService.createPaymentIntent(paymentIntentDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Payments retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'user_id', required: false, type: String })
  @ApiQuery({ name: 'booking_id', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'completed', 'failed', 'refunded'] })
  @ApiQuery({ name: 'payment_method', required: false, enum: ['credit_card', 'paypal', 'stripe', 'cash'] })
  async findAll(@Query() searchDto: PaymentSearchDto, @Request() req) {
    return await this.paymentsService.findAll(searchDto, req.user.role, req.user.id);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get payment statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStatistics(@Request() req) {
    return await this.paymentsService.getPaymentStatistics(req.user.role, req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific payment by ID' })
  @ApiResponse({ status: 200, description: 'Payment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async findOne(@Param('id') id: string, @Request() req) {
    return await this.paymentsService.findOne(id, req.user.role, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment' })
  @ApiResponse({ status: 200, description: 'Payment updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid update data' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
    @Request() req
  ) {
    return await this.paymentsService.update(id, updatePaymentDto, req.user.role, req.user.id);
  }

  @Post(':id/refund')
  @ApiOperation({ summary: 'Refund a payment' })
  @ApiResponse({ status: 200, description: 'Payment refunded successfully' })
  @ApiResponse({ status: 400, description: 'Payment cannot be refunded' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async refund(
    @Param('id') id: string,
    @Body() refundDto: RefundPaymentDto,
    @Request() req
  ) {
    return await this.paymentsService.refund(id, refundDto, req.user.role, req.user.id);
  }

  @Get('admin/all')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get all payments for admin/moderator view' })
  @ApiResponse({ status: 200, description: 'All payments retrieved successfully' })
  async getAllPayments(@Query() searchDto: PaymentSearchDto, @Request() req) {
    return await this.paymentsService.findAll(searchDto, req.user.role);
  }

  @Get('admin/statistics')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get comprehensive payment statistics for admin' })
  @ApiResponse({ status: 200, description: 'Admin statistics retrieved successfully' })
  async getAdminStatistics(@Request() req) {
    return await this.paymentsService.getPaymentStatistics(req.user.role);
  }

  @Get('user/:userId')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get all payments for a specific user (Admin/Moderator only)' })
  @ApiResponse({ status: 200, description: 'User payments retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async getUserPayments(@Param('userId') userId: string, @Query() searchDto: PaymentSearchDto) {
    return await this.paymentsService.findAll({ ...searchDto, user_id: userId }, UserRole.ADMIN);
  }

  @Get('booking/:bookingId')
  @ApiOperation({ summary: 'Get all payments for a specific booking' })
  @ApiResponse({ status: 200, description: 'Booking payments retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async getBookingPayments(@Param('bookingId') bookingId: string, @Query() searchDto: PaymentSearchDto, @Request() req) {
    return await this.paymentsService.findAll({ ...searchDto, booking_id: bookingId }, req.user.role, req.user.id);
  }
}
