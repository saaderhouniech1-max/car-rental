import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentMethod, PaymentStatus } from '../../entities/payment.entity';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { User, UserRole } from '../../entities/user.entity';
import { CreatePaymentDto, UpdatePaymentDto, PaymentSearchDto, RefundPaymentDto, PaymentIntentDto } from './dto/payment.dto';

export interface PaymentSearchResult {
  payments: Payment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaymentIntentResult {
  client_secret: string;
  payment_intent_id: string;
  amount: number;
  currency: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createPaymentDto: CreatePaymentDto, userId: string): Promise<Payment> {
    const { booking_id, amount, payment_method, payment_token } = createPaymentDto;

    // Check if booking exists and belongs to user
    const booking = await this.bookingsRepository.findOne({
      where: { id: booking_id },
      relations: ['user'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.user_id !== userId) {
      throw new ForbiddenException('You can only pay for your own bookings');
    }

    if (booking.payment_status === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Booking is already paid');
    }

    // Validate payment amount
    if (amount !== booking.total_amount) {
      throw new BadRequestException('Payment amount does not match booking total');
    }

    // Process payment with Stripe (mock implementation)
    const paymentResult = await this.processPayment({
      amount,
      currency: createPaymentDto.currency || 'USD',
      payment_method,
      payment_token,
      description: createPaymentDto.description || `Payment for booking #${booking_id}`,
    });

    // Create payment record
    const payment = this.paymentsRepository.create({
      ...createPaymentDto,
      user_id: userId,
      transaction_id: paymentResult.transaction_id,
      status: paymentResult.status,
      gateway_response: paymentResult.gateway_response,
    });

    const savedPayment = await this.paymentsRepository.save(payment);

    // Update booking payment status
    if (paymentResult.status === PaymentStatus.COMPLETED) {
      booking.payment_status = PaymentStatus.COMPLETED;
      booking.status = BookingStatus.CONFIRMED;
      await this.bookingsRepository.save(booking);
    }

    return savedPayment;
  }

  async findAll(searchDto: PaymentSearchDto, userRole: UserRole, userId?: string): Promise<PaymentSearchResult> {
    const { page = 1, limit = 10, user_id, booking_id, status, payment_method } = searchDto;

    const queryBuilder = this.paymentsRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.user', 'user')
      .leftJoinAndSelect('payment.booking', 'booking');

    // Apply filters
    if (user_id) {
      queryBuilder.andWhere('payment.user_id = :user_id', { user_id });
    } else if (userRole === UserRole.USER && userId) {
      // Regular users can only see their own payments
      queryBuilder.andWhere('payment.user_id = :userId', { userId });
    }

    if (booking_id) {
      queryBuilder.andWhere('payment.booking_id = :booking_id', { booking_id });
    }

    if (status) {
      queryBuilder.andWhere('payment.status = :status', { status });
    }

    if (payment_method) {
      queryBuilder.andWhere('payment.payment_method = :payment_method', { payment_method });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('payment.created_at', 'DESC');

    const payments = await queryBuilder.getMany();

    return {
      payments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userRole: UserRole, userId?: string): Promise<Payment> {
    const payment = await this.paymentsRepository.findOne({
      where: { id },
      relations: ['user', 'booking'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Check if user has permission to view this payment
    if (userRole === UserRole.USER && payment.user_id !== userId) {
      throw new ForbiddenException('You can only view your own payments');
    }

    return payment;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto, userRole: UserRole, userId?: string): Promise<Payment> {
    const payment = await this.findOne(id, userRole, userId);

    // Check if user has permission to update this payment
    if (userRole === UserRole.USER && payment.user_id !== userId) {
      throw new ForbiddenException('You can only update your own payments');
    }

    // Update payment
    Object.assign(payment, updatePaymentDto);

    return await this.paymentsRepository.save(payment);
  }

  async refund(id: string, refundDto: RefundPaymentDto, userRole: UserRole, userId?: string): Promise<Payment> {
    const payment = await this.findOne(id, userRole, userId);

    // Check if payment can be refunded
    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Payment cannot be refunded');
    }

    if (refundDto.amount > payment.amount) {
      throw new BadRequestException('Refund amount cannot exceed payment amount');
    }

    // Process refund with Stripe (mock implementation)
    const refundResult = await this.processRefund({
      payment_intent_id: payment.transaction_id,
      amount: refundDto.amount,
      reason: refundDto.reason,
    });

    // Update payment status
    payment.status = PaymentStatus.REFUNDED;
    payment.gateway_response = { refund_result: refundResult };

    const updatedPayment = await this.paymentsRepository.save(payment);

    // Update booking payment status if full refund
    if (refundDto.amount === payment.amount) {
      const booking = await this.bookingsRepository.findOne({ where: { id: payment.booking_id } });
      if (booking) {
        booking.payment_status = PaymentStatus.REFUNDED;
        await this.bookingsRepository.save(booking);
      }
    }

    return updatedPayment;
  }

  async createPaymentIntent(paymentIntentDto: PaymentIntentDto, userId: string): Promise<PaymentIntentResult> {
    const { booking_id, currency = 'USD' } = paymentIntentDto;

    // Check if booking exists and belongs to user
    const booking = await this.bookingsRepository.findOne({
      where: { id: booking_id },
      relations: ['user'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.user_id !== userId) {
      throw new ForbiddenException('You can only create payment intents for your own bookings');
    }

    if (booking.payment_status === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Booking is already paid');
    }

    // Create payment intent with Stripe (mock implementation)
    const paymentIntent = await this.createStripePaymentIntent({
      amount: booking.total_amount,
      currency,
      metadata: {
        booking_id,
        user_id: userId,
      },
    });

    return {
      client_secret: paymentIntent.client_secret,
      payment_intent_id: paymentIntent.id,
      amount: booking.total_amount,
      currency,
    };
  }

  async getPaymentStatistics(userRole: UserRole, userId?: string): Promise<any> {
    const queryBuilder = this.paymentsRepository.createQueryBuilder('payment');

    // Apply user filter for regular users
    if (userRole === UserRole.USER && userId) {
      queryBuilder.where('payment.user_id = :userId', { userId });
    }

    const totalPayments = await queryBuilder.getCount();

    const successfulPayments = await queryBuilder
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .getCount();

    const failedPayments = await queryBuilder
      .where('payment.status = :status', { status: PaymentStatus.FAILED })
      .getCount();

    const refundedPayments = await queryBuilder
      .where('payment.status IN (:...statuses)', {
        statuses: [PaymentStatus.REFUNDED],
      })
      .getCount();

    // Calculate total revenue
    const revenueResult = await queryBuilder
      .select('SUM(payment.amount)', 'totalRevenue')
      .where('payment.status = :paymentStatus', { paymentStatus: PaymentStatus.COMPLETED })
      .getRawOne();

    const totalRevenue = parseFloat(revenueResult?.totalRevenue || '0');

    // Calculate total refunds
    const refundResult = await queryBuilder
      .select('SUM(payment.amount)', 'totalRefunds')
      .where('payment.status IN (:...statuses)', {
        statuses: [PaymentStatus.REFUNDED],
      })
      .getRawOne();

    const totalRefunds = parseFloat(refundResult?.totalRefunds || '0');

    return {
      totalPayments,
      successfulPayments,
      failedPayments,
      refundedPayments,
      totalRevenue,
      totalRefunds,
      netRevenue: totalRevenue - totalRefunds,
    };
  }

  // Mock payment processing methods (replace with actual Stripe integration)
  private async processPayment(paymentData: any): Promise<any> {
    // Simulate payment processing
    return {
      transaction_id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: PaymentStatus.COMPLETED,
      gateway_response: 'Payment processed successfully',
    };
  }

  private async processRefund(refundData: any): Promise<any> {
    // Simulate refund processing
    return {
      refund_id: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'succeeded',
      amount: refundData.amount,
    };
  }

  private async createStripePaymentIntent(paymentIntentData: any): Promise<any> {
    // Simulate Stripe payment intent creation
    return {
      id: `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      client_secret: `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_secret_${Math.random().toString(36).substr(2, 9)}`,
      amount: paymentIntentData.amount,
      currency: paymentIntentData.currency,
    };
  }
}
