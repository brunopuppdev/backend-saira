import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ApiResponseDto,
  ResponseMeta,
} from '@interfaces/dtos/common/response.dto';

function isApiResponse<T>(data: unknown): data is ApiResponseDto<T> {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  const response = data as Record<string, unknown>;
  return (
    'success' in response &&
    'message' in response &&
    typeof response.success === 'boolean' &&
    typeof response.message === 'string'
  );
}

function isPaginatedData<T>(
  data: unknown,
): data is { items: T[]; total: number; page: number; limit: number } {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const paginatedData = data as Record<string, unknown>;
  return (
    'items' in paginatedData &&
    'total' in paginatedData &&
    'page' in paginatedData &&
    'limit' in paginatedData &&
    Array.isArray(paginatedData.items) &&
    typeof paginatedData.total === 'number' &&
    typeof paginatedData.page === 'number' &&
    typeof paginatedData.limit === 'number'
  );
}

@Injectable()
export class ResponseInterceptor<T = unknown>
  implements NestInterceptor<T, ApiResponseDto<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponseDto<T>> {
    return next.handle().pipe(
      map((data: T): ApiResponseDto<T> => {
        // Se já é uma resposta formatada, retorna como está
        if (isApiResponse<T>(data)) {
          return data;
        }

        // Construir metadados
        if (isPaginatedData(data)) {
          const meta: ResponseMeta = {
            timestamp: new Date().toISOString(),
            pagination: {
              page: data.page,
              limit: data.limit,
              total: data.total,
              totalPages: Math.ceil(data.total / data.limit),
            },
          };

          return {
            success: true,
            message: 'Dados recuperados com sucesso',
            data: data.items as T,
            meta,
          };
        }
        const meta: ResponseMeta = {
          timestamp: new Date().toISOString(),
        };

        // Formatar resposta padrão
        return {
          success: true,
          message: this.getSuccessMessage(context),
          data,
          meta,
        };
      }),
    );
  }

  private getSuccessMessage(context: ExecutionContext): string {
    const request = context.switchToHttp().getRequest<Request>();
    const { method } = request;

    switch (method) {
      case 'POST':
        return 'Recurso criado com sucesso';
      case 'PUT':
      case 'PATCH':
        return 'Recurso atualizado com sucesso';
      case 'DELETE':
        return 'Recurso removido com sucesso';
      case 'GET':
      default:
        return 'Operação realizada com sucesso';
    }
  }
}
