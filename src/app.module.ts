import { Module, MiddlewareConsumer } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import appConfig from '@infrastructure/config/app.config';
import authConfig from '@infrastructure/config/auth.config';
import databaseConfig from '@infrastructure/config/database.config';

// Infrastructure
import { DatabaseModule } from '@infrastructure/database/database.module';
import { LoggerModule } from '@infrastructure/logger/logger.module';
import { ConfigService } from '@infrastructure/config/config.service';

// Application
import { AuthModule } from '@application/auth/auth.module';
import { UserModule } from '@application/user/user.module';

// Interface
import { HealthModule } from '@interfaces/controllers/health/health.module';

// Shared
import {
  GlobalExceptionFilter,
  LoggingInterceptor,
  ResponseInterceptor,
  ValidationExceptionFilter,
} from '@/shared';

// Guards
import { JwtAuthGuard } from '@application/auth/guards/jwt-auth.guard';

// Middlewares
import { LoggerMiddleware } from '@interfaces/middlewares/logger.middleware';
import { SecurityMiddleware } from '@interfaces/middlewares/security.middleware';

import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, databaseConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // Database
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri:
          process.env.DATABASE_MONGO_URI ||
          'mongodb://localhost:27017/api-nestjs',
      }),
    }),

    // Infrastructure Layer
    DatabaseModule,
    LoggerModule,

    // Application Layer
    AuthModule,
    UserModule,

    // Interface Layer
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    ConfigService,

    // Global Guards
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },

    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },

    // Global Filters
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: ValidationExceptionFilter,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(SecurityMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
