"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const config_1 = require("@nestjs/config");
const groq_sdk_1 = require("groq-sdk");
const chat_message_schema_1 = require("./schemas/chat-message.schema");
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
let AiService = class AiService {
    constructor(chatModel, configService) {
        this.chatModel = chatModel;
        this.configService = configService;
        const apiKey = this.configService.get('GROQ_API_KEY');
        if (apiKey) {
            this.groq = new groq_sdk_1.default({ apiKey });
        }
    }
    async chat(dto, userId) {
        if (!this.groq) {
            throw new common_1.InternalServerErrorException('AI service is not configured');
        }
        const sessionId = dto.sessionId || `session_${Date.now()}`;
        const history = await this.chatModel
            .find({ sessionId })
            .sort({ createdAt: 1 })
            .limit(20)
            .select('role content');
        const messages = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...history.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: dto.message },
        ];
        const modelName = this.configService.get('GROQ_MODEL') || 'llama3-8b-8192';
        const completion = await this.groq.chat.completions.create({
            model: modelName,
            messages,
            max_tokens: 512,
            temperature: 0.7,
        });
        const reply = completion.choices[0]?.message?.content || 'I apologize, I could not generate a response.';
        await this.chatModel.insertMany([
            { sessionId, role: 'user', content: dto.message, userId },
            { sessionId, role: 'assistant', content: reply, userId },
        ]);
        return { reply, sessionId };
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(chat_message_schema_1.ChatMessage.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        config_1.ConfigService])
], AiService);
//# sourceMappingURL=ai.service.js.map