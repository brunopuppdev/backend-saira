import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { UserService } from '@application/user/user.service';
import { CreateUserDto } from '@interfaces/dtos/user/create-user.dto';
import { UpdateUserDto } from '@interfaces/dtos/user/update-user.dto';
import { UserResponseDto } from '@interfaces/dtos/user/user-response.dto';
import { PaginationDto } from '@interfaces/dtos/common/pagination.dto';
import {
  ApiResponseDto,
  PaginatedResponseDto,
} from '@interfaces/dtos/common/response.dto';
import { JwtAuthGuard } from '@application/auth/guards';
import { RolesGuard } from '@application/auth/guards';
import { Roles } from '@application/auth/decorators';
import { CurrentUser, Public } from '@application/auth/decorators';
import { OwnerGuard } from '@application/auth/guards';
import { AuthenticatedUser } from '@application/auth/types';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar novo usuário (Admin apenas)' })
  @ApiResponse({
    status: 201,
    description: 'Usuário criado com sucesso',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Acesso negado',
  })
  async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() _currentUser: AuthenticatedUser,
  ): Promise<ApiResponseDto<UserResponseDto>> {
    const user = await this.userService.create(createUserDto);

    return {
      success: true,
      message: 'Usuário criado com sucesso',
      data: user,
    };
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin', 'moderator')
  @ApiOperation({
    summary: 'Listar todos os usuários (Admin/Moderator apenas)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuários obtida com sucesso',
    type: PaginatedResponseDto,
  })
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const result = await this.userService.findAll({
      page: paginationDto.page,
      limit: paginationDto.limit,
    });

    return {
      success: true,
      message: 'Lista de usuários obtida com sucesso',
      data: result.users,
      pagination: {
        page: result.page,
        limit: paginationDto.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  @Get('me')
  @ApiOperation({ summary: 'Obter dados do usuário autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Dados do usuário obtidos com sucesso',
    type: UserResponseDto,
  })
  async getCurrentUser(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<ApiResponseDto<UserResponseDto>> {
    if (!currentUser?.id) {
      throw new BadRequestException('ID do usuário não encontrado');
    }

    const user = await this.userService.findById(currentUser.id);

    return {
      success: true,
      message: 'Dados do usuário obtidos com sucesso',
      data: user,
    };
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Buscar usuário por ID' })
  @ApiParam({ name: 'id', description: 'ID do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Usuário encontrado com sucesso',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Usuário não encontrado',
  })
  async findOne(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<UserResponseDto>> {
    const user = await this.userService.findById(id);

    return {
      success: true,
      message: 'Usuário encontrado com sucesso',
      data: user,
    };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Atualizar dados do usuário autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Usuário atualizado com sucesso',
    type: UserResponseDto,
  })
  async updateCurrentUser(
    @CurrentUser('id') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ApiResponseDto<UserResponseDto>> {
    if (!userId) {
      throw new BadRequestException('ID do usuário não informado');
    }

    const user = await this.userService.update(userId, updateUserDto);

    return {
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: user,
    };
  }

  @Patch(':id')
  @UseGuards(RolesGuard, OwnerGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Atualizar usuário por ID (Admin apenas)' })
  @ApiParam({ name: 'id', description: 'ID do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Usuário atualizado com sucesso',
    type: UserResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ApiResponseDto<UserResponseDto>> {
    const user = await this.userService.update(id, updateUserDto);

    return {
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: user,
    };
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remover usuário (Admin apenas)' })
  @ApiParam({ name: 'id', description: 'ID do usuário' })
  @ApiResponse({
    status: 204,
    description: 'Usuário removido com sucesso',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.userService.remove(id);
  }
}
