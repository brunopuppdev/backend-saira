import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerService } from '@infrastructure/logger/logger.service';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private readonly logger: LoggerService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('User-Agent') || '';
    const startTime = Date.now();

    res.on('finish', () => {
      const { statusCode } = res;
      const responseTime = Date.now() - startTime;

      this.logger.logRequest(method, originalUrl, statusCode, responseTime);

      // Log adicional para erros
      if (statusCode >= 400) {
        this.logger.logWarning(
          `${method} ${originalUrl} ${statusCode} - ${responseTime}ms - IP: ${ip} - User-Agent: ${userAgent}`,
          'HTTP_ERROR',
        );
      }
    });

    next();
  }
}
