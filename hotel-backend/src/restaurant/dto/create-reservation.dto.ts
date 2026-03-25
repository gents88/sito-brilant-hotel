import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsEmail,
  IsNumber,
  IsPositive,
  IsOptional,
  Matches,
} from 'class-validator';

export class CreateReservationDto {
  @IsString()
  @IsNotEmpty()
  guestName: string;

  @IsEmail()
  guestEmail: string;

  @IsString()
  @IsOptional()
  guestPhone?: string;

  @IsDateString()
  date: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'Time must be in HH:mm format' })
  time: string;

  @IsNumber()
  @IsPositive()
  numberOfGuests: number;

  @IsString()
  @IsOptional()
  specialRequests?: string;
}
