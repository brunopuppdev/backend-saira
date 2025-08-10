import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

interface CorsConfig {
  corsOrigins: string[];
  allowCredentials: boolean;
  allowedMethods: string[];
  allowedHeaders: string[];
}

@Injectable()
export class CorsMiddleware implements NestMiddleware {
  private readonly corsConfig: CorsConfig;

  constructor() {
    this.corsConfig = {
      corsOrigins: process.env.CORS_ORIGINS?.split(',') || [
        'http://localhost:3000',
      ],
      allowCredentials: true,
      allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Accept',
        'Authorization',
        'Cache-Control',
      ],
    };
  }

  use(req: Request, res: Response, next: NextFunction): void {
    const origin = req.headers.origin;
    // Verificar se a origem é permitida
    if (origin && this.corsConfig.corsOrigins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
    } else if (this.corsConfig.corsOrigins.includes('*')) {
      res.header('Access-Control-Allow-Origin', '*');
    }

    // Configurar headers CORS
    res.header(
      'Access-Control-Allow-Methods',
      this.corsConfig.allowedMethods.join(', '),
    );
    res.header(
      'Access-Control-Allow-Headers',
      this.corsConfig.allowedHeaders.join(', '),
    );

    if (this.corsConfig.allowCredentials) {
      res.header('Access-Control-Allow-Credentials', 'true');
    }

    // Tratar preflight requests
    // Responder a requisições OPTIONS
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  }
}
