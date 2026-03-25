import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { ChatMessageDocument } from './schemas/chat-message.schema';
import { ChatDto } from './dto/chat.dto';
export declare class AiService {
    private chatModel;
    private configService;
    private groq;
    constructor(chatModel: Model<ChatMessageDocument>, configService: ConfigService);
    chat(dto: ChatDto, userId?: string): Promise<{
        reply: string;
        sessionId: string;
    }>;
}
