// src/infrastructure/config/interfaces/config.interfaces.ts
export interface AppConfig {
  port: number;
  environment: string;
  corsOrigins: string[];
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
}

export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  saltRounds: number;
  rateLimit: RateLimitConfig;
}

export interface DatabaseConfig {
  uri: string;
  name: string;
}
