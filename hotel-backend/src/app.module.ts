import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RoomsModule } from './rooms/rooms.module';
import { BookingsModule } from './bookings/bookings.module';
import { RestaurantModule } from './restaurant/restaurant.module';
import { MenuModule } from './menu/menu.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiModule } from './ai/ai.module';
import { UploadModule } from './upload/upload.module';
import { PaymentsModule } from './payments/payments.module';
import { AnalyticsMiddleware } from './common/middleware/analytics.middleware';

let memoryServer: MongoMemoryServer | null = null;

async function startInMemoryMongo(): Promise<string> {
  if (!memoryServer) {
    // Use a MongoDB binary version compatible with older macOS hosts.
    memoryServer = await MongoMemoryServer.create({
      binary: { version: '6.0.14' },
      instance: { dbName: 'hotel-brilant' },
    });
    console.log(`Using in-memory MongoDB at ${memoryServer.getUri()}`);
  }
  return memoryServer.getUri();
}

async function getMongoUri(): Promise<string> {
  const configuredUri = process.env.MONGODB_URI;
  if (!configuredUri) {
    return startInMemoryMongo();
  }

  try {
    const connection = await mongoose.createConnection(configuredUri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    }).asPromise();
    await connection.close();
    console.log(`Connected to MongoDB at ${configuredUri}`);
    return configuredUri;
  } catch (error) {
    console.warn(
      `Unable to connect to configured MongoDB URI (${configuredUri}). Falling back to in-memory MongoDB.`,
      error instanceof Error ? error.message : error,
    );
    return startInMemoryMongo();
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      useFactory: async () => ({
        uri: await getMongoUri(),
      }),
    }),
    AuthModule,
    UsersModule,
    RoomsModule,
    BookingsModule,
    RestaurantModule,
    MenuModule,
    AnalyticsModule,
    AiModule,
    UploadModule,
    PaymentsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AnalyticsMiddleware).forRoutes('*');
  }
}
