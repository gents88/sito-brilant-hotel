import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsNumber,
  IsPositive,
  IsEmail,
  IsOptional,
  IsMongoId,
} from 'class-validator';

export class CreateBookingDto {
  @IsMongoId()
  roomId: string;

  @IsString()
  @IsNotEmpty()
  guestName: string;

  @IsEmail()
  guestEmail: string;

  @IsString()
  @IsOptional()
  guestPhone?: string;

  @IsDateString()
  checkIn: string;

  @IsDateString()
  checkOut: string;

  @IsNumber()
  @IsPositive()
  numberOfGuests: number;

  @IsString()
  @IsOptional()
  specialRequests?: string;
}
