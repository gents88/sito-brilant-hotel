"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const mongodb_memory_server_1 = require("mongodb-memory-server");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const rooms_module_1 = require("./rooms/rooms.module");
const bookings_module_1 = require("./bookings/bookings.module");
const restaurant_module_1 = require("./restaurant/restaurant.module");
const menu_module_1 = require("./menu/menu.module");
const analytics_module_1 = require("./analytics/analytics.module");
const ai_module_1 = require("./ai/ai.module");
const upload_module_1 = require("./upload/upload.module");
const payments_module_1 = require("./payments/payments.module");
const analytics_middleware_1 = require("./common/middleware/analytics.middleware");
let memoryServer = null;
async function startInMemoryMongo() {
    if (!memoryServer) {
        memoryServer = await mongodb_memory_server_1.MongoMemoryServer.create({
            binary: { version: '6.0.14' },
            instance: { dbName: 'hotel-brilant' },
        });
        console.log(`Using in-memory MongoDB at ${memoryServer.getUri()}`);
    }
    return memoryServer.getUri();
}
async function getMongoUri() {
    const configuredUri = process.env.MONGODB_URI;
    if (!configuredUri) {
        return startInMemoryMongo();
    }
    try {
        const connection = await mongoose_2.default.createConnection(configuredUri, {
            serverSelectionTimeoutMS: 2000,
            connectTimeoutMS: 2000,
        }).asPromise();
        await connection.close();
        console.log(`Connected to MongoDB at ${configuredUri}`);
        return configuredUri;
    }
    catch (error) {
        console.warn(`Unable to connect to configured MongoDB URI (${configuredUri}). Falling back to in-memory MongoDB.`, error instanceof Error ? error.message : error);
        return startInMemoryMongo();
    }
}
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(analytics_middleware_1.AnalyticsMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            mongoose_1.MongooseModule.forRootAsync({
                useFactory: async () => ({
                    uri: await getMongoUri(),
                }),
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            rooms_module_1.RoomsModule,
            bookings_module_1.BookingsModule,
            restaurant_module_1.RestaurantModule,
            menu_module_1.MenuModule,
            analytics_module_1.AnalyticsModule,
            ai_module_1.AiModule,
            upload_module_1.UploadModule,
            payments_module_1.PaymentsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map