import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggerService } from '@infrastructure/logger/logger.service';
import { ErrorResponseDto } from '@interfaces/dtos/common/response.dto';

interface HttpExceptionResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
  code?: string;
  details?: unknown;
}

interface ErrorMapping {
  status: number;
  message: string;
  code: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly errorMappings = new Map<string, ErrorMapping>([
    [
      'ValidationError',
      {
        status: 400,
        message: 'Dados de entrada inválidos',
        code: 'VALIDATION_ERROR',
      },
    ],
    [
      'CastError',
      {
        status: 400,
        message: 'Formato de ID inválido',
        code: 'INVALID_ID_FORMAT',
      },
    ],
    [
      'MongoError',
      {
        status: 500,
        message: 'Erro de banco de dados',
        code: 'DATABASE_ERROR',
      },
    ],
    [
      'JsonWebTokenError',
      { status: 401, message: 'Token inválido', code: 'INVALID_TOKEN' },
    ],
    [
      'TokenExpiredError',
      { status: 401, message: 'Token expirado', code: 'EXPIRED_TOKEN' },
    ],
  ]);

  private readonly environment = process.env.APP_ENVIRONMENT || 'development';

  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorInfo = this.processException(exception);

    const errorResponse: ErrorResponseDto = {
      success: false,
      message: errorInfo.message,
      code: errorInfo.code,
      details: errorInfo.details,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Log do erro
    this.logError(request, errorInfo, exception);

    response.status(errorInfo.status).json(errorResponse);
  }

  private processException(exception: unknown): {
    status: number;
    message: string;
    code: string;
    details: unknown;
  } {
    // HttpException do NestJS
    if (exception instanceof HttpException) {
      return this.processHttpException(exception);
    }

    // Error do JavaScript
    if (exception instanceof Error) {
      return this.processJavaScriptError(exception);
    }

    // Outros tipos
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Erro desconhecido',
      code: 'UNKNOWN_ERROR',
      details:
        this.environment === 'development'
          ? JSON.stringify(exception, null, 2)
          : null,
    };
  }

  private processHttpException(exception: HttpException): {
    status: number;
    message: string;
    code: string;
    details: unknown;
  } {
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message: string;
    let code: string;
    let details: unknown = null;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
      code = this.getHttpExceptionCode(exception);
    } else if (this.isHttpExceptionResponse(exceptionResponse)) {
      message = this.extractMessage(exceptionResponse);
      code = exceptionResponse.code || this.getHttpExceptionCode(exception);
      details = exceptionResponse.details || null;
    } else {
      message = 'Erro interno do servidor';
      code = this.getHttpExceptionCode(exception);
    }

    return { status, message, code, details };
  }

  private processJavaScriptError(exception: Error): {
    status: number;
    message: string;
    code: string;
    details: unknown;
  } {
    const errorMapping = this.errorMappings.get(exception.constructor.name);

    if (errorMapping) {
      return {
        ...errorMapping,
        details: this.environment === 'development' ? exception.stack : null,
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Erro interno do servidor',
      code: 'INTERNAL_SERVER_ERROR',
      details: this.environment === 'development' ? exception.stack : null,
    };
  }

  private isHttpExceptionResponse(
    value: unknown,
  ): value is HttpExceptionResponse {
    return (
      typeof value === 'object' &&
      value !== null &&
      ('message' in value || 'error' in value)
    );
  }

  private extractMessage(exceptionResponse: HttpExceptionResponse): string {
    if (exceptionResponse.message) {
      if (Array.isArray(exceptionResponse.message)) {
        return exceptionResponse.message.join(', ');
      }
      return exceptionResponse.message;
    }

    return exceptionResponse.error || 'Erro interno do servidor';
  }

  private getHttpExceptionCode(exception: HttpException): string {
    if (exception instanceof BadRequestException) return 'BAD_REQUEST';
    if (exception instanceof UnauthorizedException) return 'UNAUTHORIZED';
    if (exception instanceof ForbiddenException) return 'FORBIDDEN';
    if (exception instanceof NotFoundException) return 'NOT_FOUND';
    if (exception instanceof ConflictException) return 'CONFLICT';
    if (exception instanceof InternalServerErrorException)
      return 'INTERNAL_SERVER_ERROR';

    return exception.constructor.name.replace('Exception', '').toUpperCase();
  }

  private logError(
    request: Request,
    errorInfo: { status: number; message: string; code: string },
    exception: unknown,
  ): void {
    const errorMessage = `${request.method} ${request.url} - ${errorInfo.status} - ${errorInfo.message}`;
    const errorStack = this.getErrorStack(exception);

    if (errorInfo.status >= 500) {
      this.logger.logError(errorMessage, errorStack, 'GlobalExceptionFilter');
    } else {
      this.logger.logWarning(errorMessage, 'GlobalExceptionFilter');
    }
  }

  private getErrorStack(exception: unknown): string {
    if (exception instanceof Error) {
      return exception.stack || exception.message;
    }

    if (typeof exception === 'string') {
      return exception;
    }

    try {
      return JSON.stringify(exception, null, 2);
    } catch {
      return String(exception as string);
    }
  }
}
