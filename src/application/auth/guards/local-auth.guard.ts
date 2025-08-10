import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { AuthenticatedUser } from '@application/auth/types';
import { LoggerService } from '@infrastructure/logger/logger.service';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  constructor(private readonly logger: LoggerService) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    return super.canActivate(context) as boolean | Promise<boolean>;
  }

  handleRequest<TUser = AuthenticatedUser>(
    err: unknown,
    user: unknown,
    _info: unknown,
    context?: ExecutionContext,
    _status?: unknown,
  ): TUser {
    const requestInfo = this.getRequestInfo(context);

    if (err) {
      this.logAuthenticationError(err, requestInfo.ip);

      if (err instanceof Error) {
        throw err;
      }
      throw new UnauthorizedException('Erro de autenticação');
    }

    if (!user) {
      this.logger.logWarning(
        `Failed login attempt from ${requestInfo.ip}`,
        'LocalAuthGuard',
      );
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    // Validar se é um AuthenticatedUser válido
    if (!this.isValidAuthenticatedUser(user)) {
      this.logger.logError(
        `Invalid user object received from ${requestInfo.ip}`,
        undefined,
        'LocalAuthGuard',
      );
      throw new UnauthorizedException('Dados de usuário inválidos');
    }

    const authenticatedUser = user;

    if (!authenticatedUser.isActive) {
      this.logger.logWarning(
        `Inactive account login attempt: ${authenticatedUser.email} from ${requestInfo.ip}`,
        'LocalAuthGuard',
      );
      throw new UnauthorizedException('Conta desativada');
    }

    this.logger.logInfo(
      `Successful login: ${authenticatedUser.email} from ${requestInfo.ip}`,
      'LocalAuthGuard',
    );

    return authenticatedUser as TUser;
  }

  private isValidAuthenticatedUser(user: unknown): user is AuthenticatedUser {
    return (
      typeof user === 'object' &&
      user !== null &&
      'id' in user &&
      'email' in user &&
      'isActive' in user &&
      typeof (user as AuthenticatedUser).id === 'string' &&
      typeof (user as AuthenticatedUser).email === 'string' &&
      typeof (user as AuthenticatedUser).isActive === 'boolean'
    );
  }

  private getRequestInfo(context?: ExecutionContext): {
    ip: string;
    userAgent: string;
  } {
    const defaultInfo = { ip: 'unknown', userAgent: 'unknown' };

    if (!context) {
      return defaultInfo;
    }

    try {
      const request = context.switchToHttp().getRequest<Request>();
      return {
        ip: this.extractClientIp(request),
        userAgent: request.headers['user-agent'] || 'unknown',
      };
    } catch {
      return defaultInfo;
    }
  }

  private extractClientIp(request: Request): string {
    const forwardedFor = request.headers['x-forwarded-for'];

    if (typeof forwardedFor === 'string') {
      return forwardedFor.split(',')[0].trim();
    }

    if (Array.isArray(forwardedFor) && forwardedFor.length > 0) {
      return forwardedFor[0];
    }

    return (
      (request.headers['x-real-ip'] as string) ||
      request.socket?.remoteAddress ||
      'unknown'
    );
  }

  private logAuthenticationError(err: unknown, ip: string): void {
    if (err instanceof Error) {
      this.logger.logError(
        `Authentication error from ${ip}: ${err.message}`,
        err.stack,
        'LocalAuthGuard',
      );
    } else {
      const safeErrorString = this.safeStringify(err);
      this.logger.logError(
        `Authentication error from ${ip}: ${safeErrorString}`,
        undefined,
        'LocalAuthGuard',
      );
    }
  }

  private safeStringify(value: unknown): string {
    try {
      if (value === null) return 'null';
      if (value === undefined) return 'undefined';
      if (typeof value === 'string') return value;
      if (typeof value === 'number' || typeof value === 'boolean')
        return String(value);
      return JSON.stringify(value);
    } catch {
      return '[Unstringifiable Object]';
    }
  }
}
