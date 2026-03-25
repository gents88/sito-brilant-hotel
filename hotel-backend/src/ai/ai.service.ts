import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';
import { ChatMessage, ChatMessageDocument } from './schemas/chat-message.schema';
import { ChatDto } from './dto/chat.dto';

const SYSTEM_PROMPT = `You are a helpful assistant for Hotel Brilant, a luxury hotel located in Albania.
You help guests with:
- Information about the hotel, its amenities, and services
- Room types, availability, and pricing (rooms range from €80 to €350 per night)
- Booking assistance and policies (check-in 14:00, check-out 11:00)
- Restaurant information (open 07:00-23:00, serves Italian and Albanian cuisine)
- Local attractions and things to do nearby
- General hospitality questions

Hotel Brilant offers: Standard rooms, Deluxe rooms, Junior Suites, and Presidential Suites.
Free WiFi, swimming pool, spa, gym, and conference facilities are available.
Address: Bulevar Gjergj Fishta, Shengjin, Albania.
Contact: +355 22 123456 | info@hotelbrilant.com

Always be polite, professional, and helpful. Answer only in the language the guest uses.`;

@Injectable()
export class AiService {
  private groq: Groq;

  constructor(
    @InjectModel(ChatMessage.name) private chatModel: Model<ChatMessageDocument>,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('GROQ_API_KEY');
    if (apiKey) {
      this.groq = new Groq({ apiKey });
    }
  }

  async chat(dto: ChatDto, userId?: string) {
    if (!this.groq) {
      throw new InternalServerErrorException('AI service is not configured');
    }

    const sessionId = dto.sessionId || `session_${Date.now()}`;

    // Fetch conversation history for context
    const history = await this.chatModel
      .find({ sessionId })
      .sort({ createdAt: 1 })
      .limit(20)
      .select('role content');

    const messages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      ...history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      { role: 'user' as const, content: dto.message },
    ];

    const modelName = this.configService.get<string>('GROQ_MODEL') || 'llama3-8b-8192';

    const completion = await this.groq.chat.completions.create({
      model: modelName,
      messages,
      max_tokens: 512,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content || 'I apologize, I could not generate a response.';

    // Persist both turns
    await this.chatModel.insertMany([
      { sessionId, role: 'user', content: dto.message, userId },
      { sessionId, role: 'assistant', content: reply, userId },
    ]);

    return { reply, sessionId };
  }
}
