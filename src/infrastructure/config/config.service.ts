import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { IConfigPort } from '@core/domain/ports/config.port';
import {
  AppConfigVO,
  DatabaseConfigVO,
  AuthConfigVO,
} from '@core/domain/value-objects/config.vo';
import { RateLimitConfig } from '@infrastructure/config/interfaces/config.interfaces';

@Injectable()
export class ConfigService implements IConfigPort {
  constructor(private readonly configService: NestConfigService) {}

  getAppConfig(): AppConfigVO {
    return new AppConfigVO(
      this.configService.get<string>('app.name') || 'API NestJS',
      this.configService.get<string>('app.version') || '1.0.0',
      this.configService.get<string>('app.environment') || 'development',
      this.configService.get<number>('app.port') || 3000,
      this.configService.get<string[]>('app.corsOrigins') || ['*'],
      this.configService.get<number>('app.timeout') || 3000,
    );
  }

  getDatabaseConfig(): DatabaseConfigVO {
    return new DatabaseConfigVO(
      this.configService.get<string>('database.mongo.uri') ||
        'mongodb://localhost:27017/api-nestjs',
      this.configService.get<string>('database.redis.host') || 'localhost',
      this.configService.get<number>('database.redis.port') || 6379,
    );
  }

  getAuthConfig(): AuthConfigVO {
    const rateLimit: RateLimitConfig = {
      windowMs:
        this.configService.get<number>('auth.rateLimit.windowMs') ||
        15 * 60 * 1000, // 15 minutos
      max: this.configService.get<number>('auth.rateLimit.max') || 100, // 100 requests por janela
    };

    return new AuthConfigVO(
      this.configService.get<string>('auth.jwt.secret') || 'your-secret-key',
      this.configService.get<string>('auth.jwt.expiresIn') || '1d',
      this.configService.get<number>('auth.password.saltRounds') || 10,
      rateLimit,
    );
  }
}
