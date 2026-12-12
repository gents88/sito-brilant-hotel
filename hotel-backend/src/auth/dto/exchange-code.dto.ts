import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class ExchangeCodeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  code: string;
}
