import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'rejected', 'cancelled'] as const;
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed'] as const;

export class UpdateStatusDto {
  @IsIn(BOOKING_STATUSES as unknown as string[])
  status: string;
}

export class AdminResponseDto {
  @IsString()
  @MaxLength(2000)
  adminResponse: string;
}

export class AdminNotesDto {
  @IsString()
  @MaxLength(2000)
  adminNotes: string;
}

export class PaymentStatusQueryDto {
  @IsOptional()
  @IsIn(PAYMENT_STATUSES as unknown as string[])
  status?: string;
}
