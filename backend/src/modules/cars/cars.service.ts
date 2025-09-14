import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, Raw } from 'typeorm';

import { Car, CarStatus } from '../../entities/car.entity';
import { User, UserRole } from '../../entities/user.entity';
import { CreateCarDto, UpdateCarDto, CarSearchDto } from './dto/car.dto';

export interface CarSearchResult {
  cars: Car[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class CarsService {
  constructor(
    @InjectRepository(Car)
    private carsRepository: Repository<Car>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createCarDto: CreateCarDto, userId: string): Promise<Car> {
    // Check if license plate already exists
    const existingCar = await this.carsRepository.findOne({
      where: { license_plate: createCarDto.license_plate },
    });

    if (existingCar) {
      throw new BadRequestException('Car with this license plate already exists');
    }

    // Check if VIN already exists (if provided)
    if (createCarDto.vin) {
      const existingVin = await this.carsRepository.findOne({
        where: { vin: createCarDto.vin },
      });

      if (existingVin) {
        throw new BadRequestException('Car with this VIN already exists');
      }
    }

    const car = this.carsRepository.create({
      ...createCarDto,
      owner_id: userId,
    });

    return this.carsRepository.save(car);
  }

  async findAll(searchDto: CarSearchDto): Promise<CarSearchResult> {
    const {
      brand,
      model,
      min_year,
      max_year,
      fuel_type,
      transmission,
      min_seats,
      max_daily_rate,
      lat,
      lng,
      radius_km,
      page = 1,
      limit = 10,
    } = searchDto;

    const queryBuilder = this.carsRepository
      .createQueryBuilder('car')
      .leftJoinAndSelect('car.owner', 'owner')
      .leftJoinAndSelect('car.reviews', 'reviews')
      .where('car.status = :status', { status: CarStatus.AVAILABLE });

    // Apply filters
    if (brand) {
      queryBuilder.andWhere('car.brand ILIKE :brand', { brand: `%${brand}%` });
    }

    if (model) {
      queryBuilder.andWhere('car.model ILIKE :model', { model: `%${model}%` });
    }

    if (min_year) {
      queryBuilder.andWhere('car.year >= :min_year', { min_year });
    }

    if (max_year) {
      queryBuilder.andWhere('car.year <= :max_year', { max_year });
    }

    if (fuel_type) {
      queryBuilder.andWhere('car.fuel_type = :fuel_type', { fuel_type });
    }

    if (transmission) {
      queryBuilder.andWhere('car.transmission = :transmission', { transmission });
    }

    if (min_seats) {
      queryBuilder.andWhere('car.seats >= :min_seats', { min_seats });
    }

    if (max_daily_rate) {
      queryBuilder.andWhere('car.daily_rate <= :max_daily_rate', { max_daily_rate });
    }

    // Location-based search
    if (lat && lng && radius_km) {
      const earthRadius = 6371; // Earth's radius in kilometers
      queryBuilder.andWhere(
        `(
          6371 * acos(
            cos(radians(:lat)) * cos(radians(car.location_lat)) *
            cos(radians(car.location_lng) - radians(:lng)) +
            sin(radians(:lat)) * sin(radians(car.location_lat))
          )
        ) <= :radius_km`,
        { lat, lng, radius_km },
      );
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder
      .orderBy('car.created_at', 'DESC')
      .skip(offset)
      .take(limit);

    const cars = await queryBuilder.getMany();

    return {
      cars,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Car> {
    const car = await this.carsRepository.findOne({
      where: { id },
      relations: ['owner', 'reviews', 'reviews.reviewer', 'maintenance'],
    });

    if (!car) {
      throw new NotFoundException('Car not found');
    }

    return car;
  }

  async findByOwner(ownerId: string): Promise<Car[]> {
    return this.carsRepository.find({
      where: { owner_id: ownerId },
      relations: ['reviews', 'maintenance'],
      order: { created_at: 'DESC' },
    });
  }

  async update(id: string, updateCarDto: UpdateCarDto, userId: string, userRole: UserRole): Promise<Car> {
    const car = await this.findOne(id);

    // Check if user has permission to update this car
    if (car.owner_id !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only update your own cars');
    }

    // Check if license plate already exists (if being updated)
    if (updateCarDto.license_plate && updateCarDto.license_plate !== car.license_plate) {
      const existingCar = await this.carsRepository.findOne({
        where: { license_plate: updateCarDto.license_plate },
      });

      if (existingCar) {
        throw new BadRequestException('Car with this license plate already exists');
      }
    }

    // Check if VIN already exists (if being updated)
    if (updateCarDto.vin && updateCarDto.vin !== car.vin) {
      const existingVin = await this.carsRepository.findOne({
        where: { vin: updateCarDto.vin },
      });

      if (existingVin) {
        throw new BadRequestException('Car with this VIN already exists');
      }
    }

    await this.carsRepository.update(id, updateCarDto);

    return this.findOne(id);
  }

  async remove(id: string, userId: string, userRole: UserRole): Promise<void> {
    const car = await this.findOne(id);

    // Check if user has permission to delete this car
    if (car.owner_id !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only delete your own cars');
    }

    await this.carsRepository.remove(car);
  }

  async checkAvailability(id: string, startDate: Date, endDate: Date): Promise<boolean> {
    const car = await this.findOne(id);

    if (car.status !== CarStatus.AVAILABLE) {
      return false;
    }

    // Check for overlapping bookings
    const overlappingBooking = await this.carsRepository
      .createQueryBuilder('car')
      .leftJoin('car.bookings', 'booking')
      .where('car.id = :id', { id })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: ['pending', 'confirmed', 'active'],
      })
      .andWhere(
        '(booking.start_date <= :endDate AND booking.end_date >= :startDate)',
        { startDate, endDate },
      )
      .getOne();

    return !overlappingBooking;
  }

  async getCarStats(ownerId?: string): Promise<any> {
    const queryBuilder = this.carsRepository.createQueryBuilder('car');

    if (ownerId) {
      queryBuilder.where('car.owner_id = :ownerId', { ownerId });
    }

    const totalCars = await queryBuilder.getCount();
    const availableCars = await queryBuilder
      .andWhere('car.status = :status', { status: CarStatus.AVAILABLE })
      .getCount();
    const rentedCars = await queryBuilder
      .andWhere('car.status = :status', { status: CarStatus.RENTED })
      .getCount();
    const maintenanceCars = await queryBuilder
      .andWhere('car.status = :status', { status: CarStatus.MAINTENANCE })
      .getCount();

    return {
      total: totalCars,
      available: availableCars,
      rented: rentedCars,
      maintenance: maintenanceCars,
    };
  }

  async getPopularCars(limit: number = 10): Promise<Car[]> {
    return this.carsRepository
      .createQueryBuilder('car')
      .leftJoinAndSelect('car.reviews', 'reviews')
      .leftJoinAndSelect('car.owner', 'owner')
      .where('car.status = :status', { status: CarStatus.AVAILABLE })
      .orderBy('reviews.rating', 'DESC')
      .addOrderBy('car.created_at', 'DESC')
      .limit(limit)
      .getMany();
  }

  async updateCarStatus(id: string, status: CarStatus): Promise<Car> {
    const car = await this.findOne(id);
    await this.carsRepository.update(id, { status });
    return this.findOne(id);
  }
}
