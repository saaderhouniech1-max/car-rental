import { IsString, IsNumber, IsOptional, IsEnum, IsUUID, Min, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod, PaymentStatus } from '../../../entities/payment.entity';

export class CreatePaymentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  booking_id: string;

  @ApiProperty({ example: 150.00 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @ApiProperty({ example: 'credit_card', enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  payment_method: PaymentMethod;

  @ApiProperty({ example: 'tok_visa' })
  @IsString()
  payment_token: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  customer_email?: string;

  @ApiProperty({ example: 'Payment for booking #123' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdatePaymentDto {
  @ApiProperty({ example: 'paid', enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiProperty({ example: 'txn_123456789' })
  @IsOptional()
  @IsString()
  transaction_id?: string;

  @ApiProperty({ example: 'Payment processed successfully' })
  @IsOptional()
  @IsString()
  gateway_response?: string;
}

export class PaymentSearchDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', required: false })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', required: false })
  @IsOptional()
  @IsUUID()
  booking_id?: string;

  @ApiProperty({ example: 'paid', required: false, enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiProperty({ example: 'credit_card', required: false, enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  payment_method?: PaymentMethod;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}

export class RefundPaymentDto {
  @ApiProperty({ example: 50.00 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ example: 'Customer requested partial refund' })
  @IsString()
  reason: string;

  @ApiProperty({ example: 'ref_123456789' })
  @IsOptional()
  @IsString()
  refund_id?: string;
}

export class PaymentIntentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  booking_id: string;

  @ApiProperty({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @ApiProperty({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  customer_email?: string;
}
