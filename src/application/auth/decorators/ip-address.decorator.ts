import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

interface IpAddressOptions {
  defaultValue?: string;
  trustProxy?: boolean;
  customHeaders?: string[];
}

export const IpAddress = createParamDecorator(
  (options: IpAddressOptions = {}, ctx: ExecutionContext): string => {
    const {
      defaultValue = '127.0.0.1',
      trustProxy = true,
      customHeaders = [],
    } = options;

    try {
      const request = ctx.switchToHttp().getRequest<Request>();

      // Se não confiar em proxies, usar apenas IP direto
      if (!trustProxy) {
        return request.socket?.remoteAddress || request.ip || defaultValue;
      }

      // Headers padrão + customizados
      const headersToCheck = [
        'x-forwarded-for',
        'x-real-ip',
        'x-client-ip',
        ...customHeaders,
      ];

      // Tentar cada header
      for (const header of headersToCheck) {
        const value = request.headers[header.toLowerCase()];

        if (typeof value === 'string' && value.trim()) {
          // Para headers que podem ter múltiplos IPs
          if (header === 'x-forwarded-for' || value.includes(',')) {
            return value.split(',')[0].trim();
          }
          return value.trim();
        }
      }

      // Fallbacks
      if (request.socket?.remoteAddress) {
        return request.socket.remoteAddress;
      }

      return request.ip || defaultValue;
    } catch {
      return defaultValue;
    }
  },
);
