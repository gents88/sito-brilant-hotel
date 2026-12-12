import { Controller, Post, Body, Request } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service';
import { ChatDto } from './dto/chat.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // La chat è pubblica e costa token: massimo 10 messaggi al minuto per IP.
  @Post('chat')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  chat(@Body() dto: ChatDto, @Request() req) {
    const userId = req.user?._id?.toString();
    return this.aiService.chat(dto, userId);
  }
}
