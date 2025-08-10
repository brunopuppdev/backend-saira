import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from '@application/auth/decorators';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Rota de boas-vindas' })
  @ApiResponse({
    status: 200,
    description: 'Mensagem de boas-vindas',
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
