import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual, Raw } from 'typeorm';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { PaymentStatus } from '../../entities/payment.entity';
import { Car, CarStatus } from '../../entities/car.entity';
import { User, UserRole } from '../../entities/user.entity';
import { Payment } from '../../entities/payment.entity';
import { CreateBookingDto, UpdateBookingDto, BookingSearchDto, BookingAvailabilityDto, BookingCancelDto } from './dto/booking.dto';
import { NotificationEventsService } from '../notifications/notification.events';

export interface BookingSearchResult {
  bookings: Booking[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AvailabilityResult {
  available: boolean;
  conflictingBookings?: Booking[];
  totalPrice?: number;
  duration?: number;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(Car)
    private carsRepository: Repository<Car>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    private notificationEventsService: NotificationEventsService,
  ) {}

  async create(createBookingDto: CreateBookingDto, userId: string): Promise<Booking> {
    const { car_id, start_date, end_date } = createBookingDto;

    // Check if car exists and is available
    const car = await this.carsRepository.findOne({ where: { id: car_id } });
    if (!car) {
      throw new NotFoundException('Car not found');
    }

    if (car.status !== CarStatus.AVAILABLE) {
      throw new BadRequestException('Car is not available for booking');
    }

    // Check availability for the requested dates
    const availability = await this.checkAvailability({
      car_id,
      start_date,
      end_date,
    });

    if (!availability.available) {
      throw new BadRequestException('Car is not available for the selected dates');
    }

    // Calculate total price
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = car.daily_rate * duration;

    // Create booking
    const booking = this.bookingsRepository.create({
      ...createBookingDto,
      user_id: userId,
      total_amount: totalPrice,
      status: BookingStatus.PENDING,
      payment_status: PaymentStatus.PENDING,
    });

    const savedBooking = await this.bookingsRepository.save(booking);

    // Send notification for booking creation
    try {
      await this.notificationEventsService.onBookingCreated(
        userId,
        savedBooking.id,
        car.brand + ' ' + car.model
      );
    } catch (error) {
      // Log error but don't fail the booking creation
      console.error('Failed to send booking notification:', error);
    }

    return savedBooking;
  }

  async findAll(searchDto: BookingSearchDto, userRole: UserRole, userId?: string): Promise<BookingSearchResult> {
    const { page = 1, limit = 10, user_id, car_id, status, payment_status, start_date_from, start_date_to } = searchDto;

    const queryBuilder = this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.car', 'car')
      .leftJoinAndSelect('booking.payment', 'payment');

    // Apply filters
    if (user_id) {
      queryBuilder.andWhere('booking.user_id = :user_id', { user_id });
    } else if (userRole === UserRole.USER && userId) {
      // Regular users can only see their own bookings
      queryBuilder.andWhere('booking.user_id = :userId', { userId });
    }

    if (car_id) {
      queryBuilder.andWhere('booking.car_id = :car_id', { car_id });
    }

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    if (payment_status) {
      queryBuilder.andWhere('booking.payment_status = :payment_status', { payment_status });
    }

    if (start_date_from) {
      queryBuilder.andWhere('booking.start_date >= :start_date_from', { start_date_from });
    }

    if (start_date_to) {
      queryBuilder.andWhere('booking.start_date <= :start_date_to', { start_date_to });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('booking.created_at', 'DESC');

    const bookings = await queryBuilder.getMany();

    return {
      bookings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userRole: UserRole, userId?: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['user', 'car', 'payment', 'review'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Check if user has permission to view this booking
    if (userRole === UserRole.USER && booking.user_id !== userId) {
      throw new ForbiddenException('You can only view your own bookings');
    }

    return booking;
  }

  async update(id: string, updateBookingDto: UpdateBookingDto, userRole: UserRole, userId?: string): Promise<Booking> {
    const booking = await this.findOne(id, userRole, userId);

    // Check if user has permission to update this booking
    if (userRole === UserRole.USER && booking.user_id !== userId) {
      throw new ForbiddenException('You can only update your own bookings');
    }

    // If updating dates, check availability
    if (updateBookingDto.start_date || updateBookingDto.end_date) {
      const startDate = updateBookingDto.start_date || booking.start_date;
      const endDate = updateBookingDto.end_date || booking.end_date;

      // const availability = await this.checkAvailability({
      //   car_id: booking.car_id,
      //   start_date: startDate,
      //   end_date: endDate,
      //   exclude_booking_id: id,
      // });

      // if (!availability.available) {
      //   throw new BadRequestException('Car is not available for the selected dates');
      // }
    }

    // Update booking
    Object.assign(booking, updateBookingDto);

    // Recalculate total if dates changed
    if (updateBookingDto.start_date || updateBookingDto.end_date) {
      const startDate = new Date(booking.start_date);
      const endDate = new Date(booking.end_date);
      const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      booking.total_amount = booking.car.daily_rate * duration;
    }

    return await this.bookingsRepository.save(booking);
  }

  async cancel(id: string, cancelDto: BookingCancelDto, userRole: UserRole, userId?: string): Promise<Booking> {
    const booking = await this.findOne(id, userRole, userId);

    // Check if booking can be cancelled
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed booking');
    }

    // Check if user has permission to cancel this booking
    if (userRole === UserRole.USER && booking.user_id !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }

    // Update booking status
    booking.status = BookingStatus.CANCELLED;
    // booking.cancellation_reason = cancelDto.reason;
    // booking.cancelled_at = new Date();

    // Handle payment refund if requested
    if (cancelDto.refund_payment && booking.payment_status === PaymentStatus.COMPLETED) {
      // TODO: Implement payment refund logic
      booking.payment_status = PaymentStatus.REFUNDED;
    }

    return await this.bookingsRepository.save(booking);
  }

  async checkAvailability(availabilityDto: BookingAvailabilityDto): Promise<AvailabilityResult> {
    const { car_id, start_date, end_date, exclude_booking_id } = availabilityDto;

    // Check if car exists
    const car = await this.carsRepository.findOne({ where: { id: car_id } });
    if (!car) {
      throw new NotFoundException('Car not found');
    }

    if (car.status !== CarStatus.AVAILABLE) {
      return { available: false };
    }

    // Check for conflicting bookings
    const queryBuilder = this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.car_id = :car_id', { car_id })
      .andWhere('booking.status NOT IN (:...statuses)', {
        statuses: [BookingStatus.CANCELLED, BookingStatus.COMPLETED],
      })
      .andWhere(
        '(booking.start_date <= :end_date AND booking.end_date >= :start_date)',
        { start_date, end_date }
      );

    if (exclude_booking_id) {
      queryBuilder.andWhere('booking.id != :exclude_booking_id', { exclude_booking_id });
    }

    const conflictingBookings = await queryBuilder.getMany();

    if (conflictingBookings.length > 0) {
      return {
        available: false,
        conflictingBookings,
      };
    }

    // Calculate total price and duration
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = car.daily_rate * duration;

    return {
      available: true,
      totalPrice,
      duration,
    };
  }

  async getBookingStatistics(userRole: UserRole, userId?: string): Promise<any> {
    const queryBuilder = this.bookingsRepository.createQueryBuilder('booking');

    // Apply user filter for regular users
    if (userRole === UserRole.USER && userId) {
      queryBuilder.where('booking.user_id = :userId', { userId });
    }

    const totalBookings = await queryBuilder.getCount();

    const pendingBookings = await queryBuilder
      .where('booking.status = :status', { status: BookingStatus.PENDING })
      .getCount();

    const activeBookings = await queryBuilder
      .where('booking.status = :status', { status: BookingStatus.ACTIVE })
      .getCount();

    const completedBookings = await queryBuilder
      .where('booking.status = :status', { status: BookingStatus.COMPLETED })
      .getCount();

    const cancelledBookings = await queryBuilder
      .where('booking.status = :status', { status: BookingStatus.CANCELLED })
      .getCount();

    // Calculate total revenue
    const revenueResult = await queryBuilder
      .select('SUM(booking.total_amount)', 'totalRevenue')
      .where('booking.payment_status = :paymentStatus', { paymentStatus: PaymentStatus.COMPLETED })
      .getRawOne();

    const totalRevenue = parseFloat(revenueResult?.totalRevenue || '0');

    return {
      totalBookings,
      pendingBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue,
    };
  }

  async getUpcomingBookings(userId: string, limit: number = 5): Promise<Booking[]> {
    return await this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.car', 'car')
      .where('booking.user_id = :userId', { userId })
      .andWhere('booking.start_date >= :now', { now: new Date() })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.ACTIVE],
      })
      .orderBy('booking.start_date', 'ASC')
      .limit(limit)
      .getMany();
  }

  async getPastBookings(userId: string, limit: number = 10): Promise<Booking[]> {
    return await this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.car', 'car')
      .leftJoinAndSelect('booking.review', 'review')
      .where('booking.user_id = :userId', { userId })
      .andWhere('booking.end_date < :now', { now: new Date() })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
      })
      .orderBy('booking.end_date', 'DESC')
      .limit(limit)
      .getMany();
  }
}
