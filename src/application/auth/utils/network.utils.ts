interface RequestLike {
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
  protocol?: string;
}

export interface NetworkInfo {
  ip: string;
  userAgent: string;
  forwardedFor?: string;
  realIp?: string;
  host: string;
  protocol: string;
}

export class NetworkUtils {
  static getNetworkInfo(req: RequestLike): NetworkInfo {
    const getClientIp = (): string => {
      const forwarded = req.headers['x-forwarded-for'];
      if (typeof forwarded === 'string') {
        return forwarded.split(',')[0].trim();
      }

      const realIp = req.headers['x-real-ip'];
      if (typeof realIp === 'string') {
        return realIp;
      }

      return req.socket?.remoteAddress || req.ip || '127.0.0.1';
    };

    const getHeaderValue = (headerName: string): string | undefined => {
      const value = req.headers[headerName];
      if (typeof value === 'string') return value;
      if (Array.isArray(value) && value.length > 0) return value[0];
      return undefined;
    };

    return {
      ip: getClientIp(),
      userAgent: getHeaderValue('user-agent') || 'unknown',
      forwardedFor: getHeaderValue('x-forwarded-for'),
      realIp: getHeaderValue('x-real-ip'),
      host: getHeaderValue('host') || 'unknown',
      protocol: req.protocol || 'http',
    };
  }

  static getClientIp(req: RequestLike): string {
    const info = this.getNetworkInfo(req);
    return info.ip;
  }

  static getUserAgent(req: RequestLike): string {
    const info = this.getNetworkInfo(req);
    return info.userAgent;
  }
}
