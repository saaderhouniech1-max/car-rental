import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../../entities/review.entity';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { User, UserRole } from '../../entities/user.entity';
import { Car } from '../../entities/car.entity';
import { CreateReviewDto, UpdateReviewDto, ReviewSearchDto } from './dto/review.dto';

export interface ReviewSearchResult {
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CarRatingStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [key: number]: number };
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Car)
    private carsRepository: Repository<Car>,
  ) {}

  async create(createReviewDto: CreateReviewDto, userId: string): Promise<Review> {
    const { booking_id, rating, comment } = createReviewDto;

    // Check if booking exists and belongs to user
    const booking = await this.bookingsRepository.findOne({
      where: { id: booking_id },
      relations: ['user', 'car'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.user_id !== userId) {
      throw new ForbiddenException('You can only review your own bookings');
    }

    if (booking.status !== BookingStatus.COMPLETED) {
      throw new BadRequestException('You can only review completed bookings');
    }

    // Check if review already exists for this booking
    const existingReview = await this.reviewsRepository.findOne({
      where: { booking_id },
    });

    if (existingReview) {
      throw new BadRequestException('Review already exists for this booking');
    }

    // Create review
    const review = this.reviewsRepository.create({
      ...createReviewDto,
      reviewer_id: userId,
      car_id: booking.car_id,
    });

    const savedReview = await this.reviewsRepository.save(review);

    // Update car average rating
    await this.updateCarRating(booking.car_id);

    return savedReview;
  }

  async findAll(searchDto: ReviewSearchDto, userRole: UserRole, userId?: string): Promise<ReviewSearchResult> {
    const { page = 1, limit = 10, car_id, reviewer_id, rating } = searchDto;

    const queryBuilder = this.reviewsRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.reviewer', 'reviewer')
      .leftJoinAndSelect('review.car', 'car')
      .leftJoinAndSelect('review.booking', 'booking');

    // Apply filters
    if (car_id) {
      queryBuilder.andWhere('review.car_id = :car_id', { car_id });
    }

    if (reviewer_id) {
      queryBuilder.andWhere('review.reviewer_id = :reviewer_id', { reviewer_id });
    } else if (userRole === UserRole.USER && userId) {
      // Regular users can only see their own reviews
      queryBuilder.andWhere('review.reviewer_id = :userId', { userId });
    }

    if (rating) {
      queryBuilder.andWhere('review.rating = :rating', { rating });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('review.created_at', 'DESC');

    const reviews = await queryBuilder.getMany();

    return {
      reviews,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userRole: UserRole, userId?: string): Promise<Review> {
    const review = await this.reviewsRepository.findOne({
      where: { id },
      relations: ['reviewer', 'car', 'booking'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Check if user has permission to view this review
    if (userRole === UserRole.USER && review.reviewer_id !== userId) {
      throw new ForbiddenException('You can only view your own reviews');
    }

    return review;
  }

  async update(id: string, updateReviewDto: UpdateReviewDto, userRole: UserRole, userId?: string): Promise<Review> {
    const review = await this.findOne(id, userRole, userId);

    // Check if user has permission to update this review
    if (userRole === UserRole.USER && review.reviewer_id !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    // Update review
    Object.assign(review, updateReviewDto);

    const updatedReview = await this.reviewsRepository.save(review);

    // Update car average rating
    await this.updateCarRating(review.car_id);

    return updatedReview;
  }

  async remove(id: string, userRole: UserRole, userId?: string): Promise<void> {
    const review = await this.findOne(id, userRole, userId);

    // Check if user has permission to delete this review
    if (userRole === UserRole.USER && review.reviewer_id !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const carId = review.car_id;

    await this.reviewsRepository.remove(review);

    // Update car average rating
    await this.updateCarRating(carId);
  }

  async getCarReviews(carId: string, page: number = 1, limit: number = 10): Promise<ReviewSearchResult> {
    const queryBuilder = this.reviewsRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.reviewer', 'reviewer')
      .leftJoinAndSelect('review.car', 'car')
      .where('review.car_id = :carId', { carId });

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('review.created_at', 'DESC');

    const reviews = await queryBuilder.getMany();

    return {
      reviews,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getCarRatingStats(carId: string): Promise<CarRatingStats> {
    // Check if car exists
    const car = await this.carsRepository.findOne({ where: { id: carId } });
    if (!car) {
      throw new NotFoundException('Car not found');
    }

    // Get average rating and total reviews
    const stats = await this.reviewsRepository
      .createQueryBuilder('review')
      .select([
        'AVG(review.rating) as averageRating',
        'COUNT(review.id) as totalReviews',
      ])
      .where('review.car_id = :carId', { carId })
      .getRawOne();

    // Get rating distribution
    const distribution = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('review.rating', 'rating')
      .addSelect('COUNT(review.id)', 'count')
      .where('review.car_id = :carId', { carId })
      .groupBy('review.rating')
      .getRawMany();

    const ratingDistribution = {};
    for (let i = 1; i <= 5; i++) {
      ratingDistribution[i] = 0;
    }

    distribution.forEach((item) => {
      ratingDistribution[item.rating] = parseInt(item.count);
    });

    return {
      averageRating: parseFloat(stats.averageRating || '0'),
      totalReviews: parseInt(stats.totalReviews || '0'),
      ratingDistribution,
    };
  }

  async getUserReviews(userId: string, page: number = 1, limit: number = 10): Promise<ReviewSearchResult> {
    const queryBuilder = this.reviewsRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.reviewer', 'reviewer')
      .leftJoinAndSelect('review.car', 'car')
      .where('review.reviewer_id = :userId', { userId });

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by creation date
    queryBuilder.orderBy('review.created_at', 'DESC');

    const reviews = await queryBuilder.getMany();

    return {
      reviews,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getReviewStatistics(userRole: UserRole, userId?: string): Promise<any> {
    const queryBuilder = this.reviewsRepository.createQueryBuilder('review');

    // Apply user filter for regular users
    if (userRole === UserRole.USER && userId) {
      queryBuilder.where('review.reviewer_id = :userId', { userId });
    }

    const totalReviews = await queryBuilder.getCount();

    const averageRating = await queryBuilder
      .select('AVG(review.rating)', 'averageRating')
      .getRawOne();

    const ratingDistribution = await queryBuilder
      .select('review.rating', 'rating')
      .addSelect('COUNT(review.id)', 'count')
      .groupBy('review.rating')
      .getRawMany();

    const distribution = {};
    for (let i = 1; i <= 5; i++) {
      distribution[i] = 0;
    }

    ratingDistribution.forEach((item) => {
      distribution[item.rating] = parseInt(item.count);
    });

    return {
      totalReviews,
      averageRating: parseFloat(averageRating.averageRating || '0'),
      ratingDistribution: distribution,
    };
  }

  private async updateCarRating(carId: string): Promise<void> {
    const stats = await this.getCarRatingStats(carId);
    
    // Note: averageRating is a virtual property, so we don't update it in the database
    // The rating is calculated dynamically from reviews
    console.log(`Car ${carId} rating updated: ${stats.averageRating}/5 (${stats.totalReviews} reviews)`);
  }
}
