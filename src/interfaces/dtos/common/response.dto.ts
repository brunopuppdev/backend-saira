import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResponseMeta {
  timestamp?: string;
  requestId?: string;
  version?: string;
  pagination?: PaginationMeta;
  [key: string]: unknown;
}

export class ApiResponseDto<T = unknown> {
  @ApiProperty({
    description: 'Status da resposta',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Mensagem da resposta',
    example: 'Operação realizada com sucesso',
  })
  message: string;

  @ApiPropertyOptional({
    description: 'Dados da resposta',
  })
  data?: T;

  @ApiPropertyOptional({
    description: 'Metadados adicionais',
  })
  meta?: ResponseMeta;
}

export class PaginatedResponseDto<T = unknown> extends ApiResponseDto<T[]> {
  @ApiProperty({
    description: 'Informações de paginação',
    example: {
      page: 1,
      limit: 10,
      total: 100,
      totalPages: 10,
    },
  })
  pagination: PaginationMeta;
}

export class ErrorResponseDto {
  @ApiProperty({
    description: 'Status da resposta',
    example: false,
  })
  success: boolean;

  @ApiProperty({
    description: 'Mensagem de erro',
    example: 'Erro interno do servidor',
  })
  message: string;

  @ApiPropertyOptional({
    description: 'Código do erro',
    example: 'INTERNAL_SERVER_ERROR',
  })
  code?: string;

  @ApiPropertyOptional({
    description: 'Detalhes do erro',
  })
  details?: unknown;

  @ApiProperty({
    description: 'Timestamp do erro',
    example: '2024-01-01T00:00:00.000Z',
  })
  timestamp: string;

  @ApiProperty({
    description: 'Path da requisição',
    example: '/api/users',
  })
  path: string;
}
