import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { LoggerService } from '@infrastructure/logger/logger.service';
import { AuthenticatedUser } from '@application/auth/types';

interface JwtError {
  name?: string;
  message?: string;
  expiredAt?: Date;
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private reflector: Reflector,
    private readonly logger: LoggerService,
  ) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context) as boolean | Promise<boolean>;
  }

  handleRequest<TUser = AuthenticatedUser>(
    err: unknown,
    user: unknown,
    info: unknown,
    context?: ExecutionContext,
    _status?: unknown,
  ): TUser {
    const request = context.switchToHttp().getRequest<Request>();
    const clientIp = this.getClientIp(request);

    if (err || !user) {
      const authHeader = request.headers.authorization;

      if (!authHeader) {
        this.logger.warn(`Missing authorization header from ${clientIp}`);
        throw new UnauthorizedException('Token de acesso é obrigatório');
      }

      // Type guard para verificar se info é um JwtError
      if (this.isJwtError(info)) {
        if (info.name === 'TokenExpiredError') {
          this.logger.warn(`Expired token from ${clientIp}`);
          throw new UnauthorizedException('Token expirado');
        }

        if (info.name === 'JsonWebTokenError') {
          this.logger.warn(
            `Invalid token from ${clientIp}: ${info.message || 'Unknown error'}`,
          );
          throw new UnauthorizedException('Token inválido');
        }

        this.logger.warn(
          `JWT error from ${clientIp}: ${info.name} - ${info.message || 'Unknown'}`,
        );
      }

      if (err instanceof Error) {
        this.logger.error(
          `Authentication error from ${clientIp}: ${err.message}`,
          err.stack,
        );
        throw err;
      }

      this.logger.warn(`Unauthorized access attempt from ${clientIp}`);
      throw new UnauthorizedException('Acesso não autorizado');
    }

    this.logger.log(`Successful JWT authentication from ${clientIp}`);

    return user as TUser;
  }

  private isJwtError(info: unknown): info is JwtError {
    return (
      typeof info === 'object' &&
      info !== null &&
      'name' in info &&
      typeof (info as JwtError).name === 'string'
    );
  }

  private getClientIp(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }

    const realIp = request.headers['x-real-ip'];
    if (typeof realIp === 'string') {
      return realIp;
    }

    return request.socket?.remoteAddress || request.ip || '127.0.0.1';
  }
}
