import { IsString, IsNumber, IsOptional, IsEnum, IsArray, Min, Max, IsDecimal } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FuelType, Transmission, CarStatus } from '../../../entities/car.entity';

export class CreateCarDto {
  @ApiProperty({ example: 'Toyota' })
  @IsString()
  brand: string;

  @ApiProperty({ example: 'Camry' })
  @IsString()
  model: string;

  @ApiProperty({ example: 2023 })
  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @ApiProperty({ example: 'ABC-123' })
  @IsString()
  license_plate: string;

  @ApiProperty({ example: '1HGBH41JXMN109186', required: false })
  @IsOptional()
  @IsString()
  vin?: string;

  @ApiProperty({ example: 'White', required: false })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({ enum: FuelType, required: false })
  @IsOptional()
  @IsEnum(FuelType)
  fuel_type?: FuelType;

  @ApiProperty({ enum: Transmission, required: false })
  @IsOptional()
  @IsEnum(Transmission)
  transmission?: Transmission;

  @ApiProperty({ example: 5, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  seats?: number;

  @ApiProperty({ example: 50.00 })
  @IsDecimal()
  @Min(0)
  daily_rate: number;

  @ApiProperty({ example: 10.00, required: false })
  @IsOptional()
  @IsDecimal()
  @Min(0)
  hourly_rate?: number;

  @ApiProperty({ example: 'Comfortable sedan with great fuel economy', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: { 'AC': true, 'GPS': true }, required: false })
  @IsOptional()
  features?: Record<string, any>;

  @ApiProperty({ example: ['image1.jpg', 'image2.jpg'], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];

  @ApiProperty({ example: 40.7128, required: false })
  @IsOptional()
  @IsNumber()
  location_lat?: number;

  @ApiProperty({ example: -74.0060, required: false })
  @IsOptional()
  @IsNumber()
  location_lng?: number;

  @ApiProperty({ example: '123 Main St, New York, NY', required: false })
  @IsOptional()
  @IsString()
  address?: string;
}

export class UpdateCarDto {
  @ApiProperty({ example: 'Toyota', required: false })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({ example: 'Camry', required: false })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ example: 2023, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year?: number;

  @ApiProperty({ example: 'ABC-123', required: false })
  @IsOptional()
  @IsString()
  license_plate?: string;

  @ApiProperty({ example: '1HGBH41JXMN109186', required: false })
  @IsOptional()
  @IsString()
  vin?: string;

  @ApiProperty({ example: 'White', required: false })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({ enum: FuelType, required: false })
  @IsOptional()
  @IsEnum(FuelType)
  fuel_type?: FuelType;

  @ApiProperty({ enum: Transmission, required: false })
  @IsOptional()
  @IsEnum(Transmission)
  transmission?: Transmission;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  seats?: number;

  @ApiProperty({ example: 50.00, required: false })
  @IsOptional()
  @IsDecimal()
  @Min(0)
  daily_rate?: number;

  @ApiProperty({ example: 10.00, required: false })
  @IsOptional()
  @IsDecimal()
  @Min(0)
  hourly_rate?: number;

  @ApiProperty({ example: 'Comfortable sedan with great fuel economy', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: { 'AC': true, 'GPS': true }, required: false })
  @IsOptional()
  features?: Record<string, any>;

  @ApiProperty({ example: ['image1.jpg', 'image2.jpg'], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];

  @ApiProperty({ example: 40.7128, required: false })
  @IsOptional()
  @IsNumber()
  location_lat?: number;

  @ApiProperty({ example: -74.0060, required: false })
  @IsOptional()
  @IsNumber()
  location_lng?: number;

  @ApiProperty({ example: '123 Main St, New York, NY', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ enum: CarStatus, required: false })
  @IsOptional()
  @IsEnum(CarStatus)
  status?: CarStatus;
}

export class CarSearchDto {
  @ApiProperty({ example: 'Toyota', required: false })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({ example: 'Camry', required: false })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ example: 2020, required: false })
  @IsOptional()
  @IsNumber()
  min_year?: number;

  @ApiProperty({ example: 2023, required: false })
  @IsOptional()
  @IsNumber()
  max_year?: number;

  @ApiProperty({ enum: FuelType, required: false })
  @IsOptional()
  @IsEnum(FuelType)
  fuel_type?: FuelType;

  @ApiProperty({ enum: Transmission, required: false })
  @IsOptional()
  @IsEnum(Transmission)
  transmission?: Transmission;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  min_seats?: number;

  @ApiProperty({ example: 50.00, required: false })
  @IsOptional()
  @IsDecimal()
  @Min(0)
  max_daily_rate?: number;

  @ApiProperty({ example: 40.7128, required: false })
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiProperty({ example: -74.0060, required: false })
  @IsOptional()
  @IsNumber()
  lng?: number;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  radius_km?: number;

  @ApiProperty({ example: 1, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiProperty({ example: 10, default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}
