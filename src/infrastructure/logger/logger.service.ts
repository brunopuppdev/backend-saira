import { Injectable, ConsoleLogger, LogLevel } from '@nestjs/common';
import { ConfigService } from '@infrastructure/config/config.service';

@Injectable()
export class LoggerService extends ConsoleLogger {
  constructor(private readonly configService: ConfigService) {
    super();
    this.setLogLevels(this.getLogLevels());
  }

  private getLogLevels(): LogLevel[] {
    const appConfig = this.configService.getAppConfig();

    if (appConfig.isProduction) {
      return ['error', 'warn'];
    }

    if (appConfig.isDevelopment) {
      return ['log', 'error', 'warn', 'debug', 'verbose'];
    }

    return ['log', 'error', 'warn'];
  }

  logRequest(
    method: string,
    url: string,
    statusCode: number,
    responseTime: number,
  ) {
    const message = `${method} ${url} ${statusCode} - ${responseTime}ms`;
    this.log(message, 'HTTP');
  }

  // Método atualizado para aceitar string como primeira opção
  logError(message: string, stack?: string, context?: string): void;
  logError(error: Error, context?: string): void;
  logError(
    messageOrError: string | Error,
    stackOrContext?: string,
    context?: string,
  ): void {
    if (typeof messageOrError === 'string') {
      // Caso: logError(message, stack, context)
      this.error(messageOrError, stackOrContext, context);
    } else {
      // Caso: logError(error, context)
      this.error(messageOrError.message, messageOrError.stack, stackOrContext);
    }
  }

  logInfo(message: string, context?: string) {
    this.log(message, context);
  }

  logWarning(message: string, context?: string) {
    this.warn(message, context);
  }

  logDebug(message: string, context?: string) {
    this.debug(message, context);
  }

  // Métodos auxiliares para diferentes tipos de log
  logHttpRequest(
    method: string,
    url: string,
    statusCode: number,
    responseTime: number,
    context = 'HTTP',
  ) {
    const message = `${method} ${url} ${statusCode} - ${responseTime}ms`;
    this.log(message, context);
  }

  logException(message: string, stack?: string, context = 'Exception') {
    this.error(message, stack, context);
  }

  logSystemError(error: Error, context = 'System') {
    this.error(error.message, error.stack, context);
  }
}
