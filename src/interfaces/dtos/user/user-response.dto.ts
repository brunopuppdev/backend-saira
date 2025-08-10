import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({
    description: 'ID único do usuário',
    example: '507f1f77bcf86cd799439011',
  })
  id: string;

  @ApiProperty({
    description: 'Nome do usuário',
    example: 'João da Silva',
  })
  name: string;

  @ApiProperty({
    description: 'Email do usuário',
    example: 'usuario@exemplo.com',
  })
  email: string;

  @ApiProperty({
    description: 'Papel do usuário',
    example: 'user',
    enum: ['user', 'admin', 'moderator'],
  })
  role: string;

  @ApiProperty({
    description: 'Status ativo do usuário',
    example: true,
  })
  isActive: boolean;

  @ApiPropertyOptional({
    description: 'URL do avatar',
    example: 'https://exemplo.com/avatar.jpg',
  })
  avatar?: string;

  @ApiPropertyOptional({
    description: 'Telefone do usuário',
    example: '+55 11 99999-9999',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Data de nascimento',
    example: '1990-01-01T00:00:00.000Z',
  })
  birthDate?: Date;

  @ApiProperty({
    description: 'Data de criação',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data de atualização',
    example: '2024-01-01T00:00:00.000Z',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Data do último login',
    example: '2024-01-01T00:00:00.000Z',
  })
  lastLoginAt?: Date;
}
