import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ConfigService } from '@infrastructure/config/config.service';
import { DatabaseService } from '@infrastructure/database/database.service';
import { ApiResponseDto } from '@interfaces/dtos/common/response.dto';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Verificar saúde da aplicação' })
  @ApiResponse({
    status: 200,
    description: 'Status da aplicação',
  })
  getHealth(): ApiResponseDto {
    const appConfig = this.configService.getAppConfig();
    const isDbConnected = this.databaseService.isConnected();

    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: appConfig.version,
      environment: appConfig.environment,
      uptime: process.uptime(),
      services: {
        database: {
          status: isDbConnected ? 'connected' : 'disconnected',
        },
      },
    };

    return {
      success: true,
      message: 'Health check realizado com sucesso',
      data: health,
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Verificar se a aplicação está pronta' })
  @ApiResponse({
    status: 200,
    description: 'Aplicação pronta',
  })
  getReadiness(): ApiResponseDto {
    const isDbConnected = this.databaseService.isConnected();

    if (!isDbConnected) {
      return {
        success: false,
        message: 'Aplicação não está pronta',
        data: { ready: false, reason: 'Database not connected' },
      };
    }

    return {
      success: true,
      message: 'Aplicação está pronta',
      data: { ready: true },
    };
  }

  @Get('live')
  @ApiOperation({ summary: 'Verificar se a aplicação está viva' })
  @ApiResponse({
    status: 200,
    description: 'Aplicação viva',
  })
  getLiveness(): ApiResponseDto {
    return {
      success: true,
      message: 'Aplicação está viva',
      data: { alive: true, timestamp: new Date().toISOString() },
    };
  }
}
