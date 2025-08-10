import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Request as ExpressRequest } from 'express';
import { AuthService } from '@application/auth/auth.service';
import { LoginDto } from '@interfaces/dtos/auth/login.dto';
import { RegisterDto } from '@interfaces/dtos/auth/register.dto';
import { ApiResponseDto } from '@interfaces/dtos/common/response.dto';
import { UserResponseDto } from '@interfaces/dtos/user/user-response.dto';
import { JwtAuthGuard } from '@application/auth/guards';
import { LocalAuthGuard } from '@application/auth/guards';

interface AuthenticatedRequest extends ExpressRequest {
  user: UserResponseDto;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar novo usuário' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'Usuário registrado com sucesso',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 409,
    description: 'Email já cadastrado',
  })
  async register(@Body() registerDto: RegisterDto): Promise<ApiResponseDto> {
    const result = await this.authService.register(registerDto);

    return {
      success: true,
      message: 'Usuário registrado com sucesso',
      data: result,
    };
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Fazer login' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login realizado com sucesso',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciais inválidas',
  })
  async login(
    @Request() req: AuthenticatedRequest,
    @Body() loginDto: LoginDto,
  ): Promise<ApiResponseDto> {
    const result = await this.authService.login(loginDto);

    return {
      success: true,
      message: 'Login realizado com sucesso',
      data: result,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter perfil do usuário autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Perfil obtido com sucesso',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Token inválido',
  })
  async getProfile(
    @Request() req: AuthenticatedRequest,
  ): Promise<ApiResponseDto<UserResponseDto>> {
    // Simular operação assíncrona se necessário
    await Promise.resolve();

    return {
      success: true,
      message: 'Perfil obtido com sucesso',
      data: req.user,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Fazer logout' })
  @ApiResponse({
    status: 200,
    description: 'Logout realizado com sucesso',
  })
  async logout(): Promise<ApiResponseDto> {
    // Aqui você pode implementar invalidação de token se necessário
    // Exemplo: await this.authService.invalidateToken(token);
    await Promise.resolve();

    return {
      success: true,
      message: 'Logout realizado com sucesso',
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('verify')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verificar se o token é válido' })
  @ApiResponse({
    status: 200,
    description: 'Token válido',
  })
  @ApiResponse({
    status: 401,
    description: 'Token inválido',
  })
  async verifyToken(
    @Request() req: AuthenticatedRequest,
  ): Promise<ApiResponseDto> {
    // Simular verificação assíncrona se necessário
    await Promise.resolve();

    return {
      success: true,
      message: 'Token válido',
      data: { userId: req.user.id },
    };
  }
}
