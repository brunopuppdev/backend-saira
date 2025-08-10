import {
  Injectable,
  NestMiddleware,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@infrastructure/config/config.service';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitStore {
  [ip: string]: RateLimitEntry;
}

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private store: RateLimitStore = {};

  constructor(private readonly configService: ConfigService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const authConfig = this.configService.getAuthConfig();
    const ip = this.getClientIP(req);
    const now = Date.now();
    const windowMs = authConfig.rateLimit.windowMs;
    const maxRequests = authConfig.rateLimit.max;

    // Limpar entradas expiradas
    this.cleanupExpiredEntries(now);

    // Verificar se IP existe no store
    if (!this.store[ip]) {
      this.store[ip] = {
        count: 1,
        resetTime: now + windowMs,
      };
    } else {
      // Verificar se janela de tempo expirou
      if (now > this.store[ip].resetTime) {
        this.store[ip] = {
          count: 1,
          resetTime: now + windowMs,
        };
      } else {
        this.store[ip].count++;
      }
    }

    const current = this.store[ip];

    // Definir headers de rate limit
    res.setHeader('X-RateLimit-Limit', maxRequests.toString());
    res.setHeader(
      'X-RateLimit-Remaining',
      Math.max(0, maxRequests - current.count).toString(),
    );
    res.setHeader(
      'X-RateLimit-Reset',
      Math.ceil(current.resetTime / 1000).toString(),
    );

    // Verificar se excedeu o limite
    if (current.count > maxRequests) {
      throw new HttpException(
        {
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Try again later.',
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    next();
  }

  private getClientIP(req: Request): string {
    return (
      req.ip ||
      req.connection?.remoteAddress ||
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      '127.0.0.1'
    );
  }

  private cleanupExpiredEntries(now: number): void {
    Object.keys(this.store).forEach(ip => {
      if (now > this.store[ip].resetTime) {
        delete this.store[ip];
      }
    });
  }
}
