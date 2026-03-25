import { Controller, Post, Body, Request, UseGuards, Optional } from '@nestjs/common';
import { AiService } from './ai.service';
import { ChatDto } from './dto/chat.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  chat(@Body() dto: ChatDto, @Request() req) {
    const userId = req.user?._id?.toString();
    return this.aiService.chat(dto, userId);
  }
}
