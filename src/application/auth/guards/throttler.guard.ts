import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { NetworkUtils } from '@application/auth/utils/network.utils';

interface ThrottlerRequest extends Record<string, unknown> {
  headers: {
    'x-forwarded-for'?: string | string[];
    'x-real-ip'?: string | string[];
    'user-agent'?: string | string[];
    [key: string]: string | string[] | undefined;
  };
  socket?: {
    remoteAddress?: string;
  };
  ip?: string;
}

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, unknown>): Promise<string> {
    const request = this.validateRequest(req);

    const networkInfo = NetworkUtils.getNetworkInfo(request);

    // Usar combinação de IP e User-Agent para tracking
    return Promise.resolve(`${networkInfo.ip}-${networkInfo.userAgent}`);
  }

  protected errorMessage =
    'Muitas tentativas. Tente novamente em alguns minutos.';

  private validateRequest(req: Record<string, unknown>): ThrottlerRequest {
    // Type guard para garantir que o request tem a estrutura esperada
    if (
      req &&
      typeof req === 'object' &&
      'headers' in req &&
      typeof req.headers === 'object'
    ) {
      return req as ThrottlerRequest;
    }

    // Fallback com estrutura mínima
    return {
      headers: {},
      ...req,
    } as ThrottlerRequest;
  }
}
