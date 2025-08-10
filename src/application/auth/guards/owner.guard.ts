import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser } from '@application/auth/types';

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as AuthenticatedUser;
    const resourceId = request.params.id;

    if (!user) {
      throw new ForbiddenException('Usuário não autenticado');
    }

    // Admin pode acessar qualquer recurso
    if (user.role === 'admin') {
      return true;
    }

    // Usuário só pode acessar seus próprios recursos
    if (user.id !== resourceId) {
      throw new ForbiddenException(
        'Você só pode acessar seus próprios recursos',
      );
    }

    return true;
  }
}
