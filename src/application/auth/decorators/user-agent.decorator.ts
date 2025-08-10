import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

interface UserAgentOptions {
  defaultValue?: string;
  fallbackHeaders?: string[];
}

export const UserAgent = createParamDecorator(
  (options: UserAgentOptions = {}, ctx: ExecutionContext): string => {
    const { defaultValue = 'unknown', fallbackHeaders = [] } = options;

    try {
      const request = ctx.switchToHttp().getRequest<Request>();

      // Tentar user-agent principal
      const userAgent = request.headers['user-agent'];
      if (typeof userAgent === 'string' && userAgent.trim()) {
        return userAgent.trim();
      }

      // Tentar headers alternativos
      for (const headerName of fallbackHeaders) {
        const fallbackHeader = request.headers[headerName.toLowerCase()];
        if (typeof fallbackHeader === 'string' && fallbackHeader.trim()) {
          return fallbackHeader.trim();
        }
      }

      return defaultValue;
    } catch {
      return defaultValue;
    }
  },
);
