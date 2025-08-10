import { RateLimitConfig } from '@infrastructure/config/interfaces/config.interfaces';

export class AppConfigVO {
  constructor(
    public readonly name: string,
    public readonly version: string,
    public readonly environment: string,
    public readonly port: number,
    public readonly corsOrigins: string[],
    public readonly timeout?: number,
  ) {}

  get isDevelopment(): boolean {
    return this.environment === 'development';
  }

  get isProduction(): boolean {
    return this.environment === 'production';
  }

  get defaultTimeout(): number {
    return this.timeout || 30000; // 30 segundos padrão
  }
}

export class DatabaseConfigVO {
  constructor(
    public readonly mongoUri: string,
    public readonly redisHost: string,
    public readonly redisPort: number,
  ) {}
}

export class AuthConfigVO {
  constructor(
    public readonly jwtSecret: string,
    public readonly jwtExpiresIn: string,
    public readonly saltRounds: number,
    public readonly rateLimit: RateLimitConfig,
  ) {}
}
