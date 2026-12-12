import { IsString, IsNotEmpty, IsOptional, MaxLength, Matches } from 'class-validator';

export class ChatDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  message: string;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_-]+$/, { message: 'sessionId contiene caratteri non validi' })
  sessionId?: string;
}
