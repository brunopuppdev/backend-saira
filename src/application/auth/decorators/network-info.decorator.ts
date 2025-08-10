import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import {
  NetworkUtils,
  NetworkInfo,
} from '@application/auth/utils/network.utils';

export const NetworkInfoDecorator = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): NetworkInfo => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return NetworkUtils.getNetworkInfo(request);
  },
);
