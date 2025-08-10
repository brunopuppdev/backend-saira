import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  RequestTimeoutException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { ConfigService } from '@infrastructure/config/config.service';
import { Request } from 'express';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  private readonly defaultTimeout = 30000;

  constructor(private readonly configService?: ConfigService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const timeoutMs = this.getTimeoutForRoute(context);

    return next.handle().pipe(
      timeout(timeoutMs),
      catchError((error: Error) => {
        if (error instanceof TimeoutError) {
          return throwError(
            () => new RequestTimeoutException('Request timeout'),
          );
        }
        return this.handleError(error);
      }),
    );
  }

  private getTimeoutForRoute(context: ExecutionContext): number {
    // Você pode customizar o timeout baseado na rota
    const request = context.switchToHttp().getRequest<Request>();
    const { url } = request;

    // Exemplos de timeouts específicos por rota
    if (url?.includes('/upload')) {
      return 60000; // 1 minuto para uploads
    }

    if (url?.includes('/report') || url?.includes('/export')) {
      return 120000; // 2 minutos para relatórios
    }

    // Usar configuração do environment ou valor padrão
    return this.configService?.getAppConfig()?.timeout || this.defaultTimeout;
  }

  private handleError(error: unknown): Observable<never> {
    if (error instanceof Error) {
      return throwError(() => error);
    }

    // Log do erro desconhecido para debugging
    console.error('Unknown error type in TimeoutInterceptor:', error);

    return throwError(
      () => new InternalServerErrorException('An unexpected error occurred'),
    );
  }
}
