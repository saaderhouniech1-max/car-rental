import { IsString, IsNumber, IsOptional, IsEnum, IsDateString, IsUUID, Min, Max, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BookingStatus } from '../../../entities/booking.entity';
import { PaymentStatus } from '../../../entities/payment.entity';

export class CreateBookingDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  car_id: string;

  @ApiProperty({ example: '2024-01-15T10:00:00Z' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2024-01-17T18:00:00Z' })
  @IsDateString()
  end_date: string;

  @ApiProperty({ example: '123 Main St, City' })
  @IsString()
  pickup_location: string;

  @ApiProperty({ example: '456 Oak Ave, City' })
  @IsString()
  return_location: string;

  @ApiProperty({ example: 'Special instructions for pickup' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: 2 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  passengers?: number;
}

export class UpdateBookingDto {
  @ApiProperty({ example: 'confirmed' })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiProperty({ example: '2024-01-15T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiProperty({ example: '2024-01-17T18:00:00Z' })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiProperty({ example: '123 Main St, City' })
  @IsOptional()
  @IsString()
  pickup_location?: string;

  @ApiProperty({ example: '456 Oak Ave, City' })
  @IsOptional()
  @IsString()
  return_location?: string;

  @ApiProperty({ example: 'Updated notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: 3 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  passengers?: number;
}

export class BookingSearchDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', required: false })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', required: false })
  @IsOptional()
  @IsUUID()
  car_id?: string;

  @ApiProperty({ example: 'pending', required: false })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiProperty({ example: 'paid', required: false })
  @IsOptional()
  @IsEnum(PaymentStatus)
  payment_status?: PaymentStatus;

  @ApiProperty({ example: '2024-01-01', required: false })
  @IsOptional()
  @IsDateString()
  start_date_from?: string;

  @ApiProperty({ example: '2024-01-31', required: false })
  @IsOptional()
  @IsDateString()
  start_date_to?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

export class BookingAvailabilityDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  car_id: string;

  @ApiProperty({ example: '2024-01-15T10:00:00Z' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2024-01-17T18:00:00Z' })
  @IsDateString()
  end_date: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', required: false })
  @IsOptional()
  @IsUUID()
  exclude_booking_id?: string;
}

export class BookingCancelDto {
  @ApiProperty({ example: 'Customer requested cancellation' })
  @IsString()
  reason: string;

  @ApiProperty({ example: true })
  @IsOptional()
  @IsBoolean()
  refund_payment?: boolean = true;
}
