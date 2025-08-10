import {
  IsString,
  IsOptional,
  IsArray,
  IsObject,
  IsEnum,
  MaxLength,
  IsUrl,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

class SocialLinksDto {
  @ApiPropertyOptional({ description: 'GitHub username', example: 'johndoe' })
  @IsOptional()
  @IsString()
  github?: string;

  @ApiPropertyOptional({ description: 'LinkedIn profile', example: 'johndoe' })
  @IsOptional()
  @IsString()
  linkedin?: string;

  @ApiPropertyOptional({ description: 'Twitter handle', example: '@johndoe' })
  @IsOptional()
  @IsString()
  twitter?: string;

  @ApiPropertyOptional({ description: 'Instagram handle', example: '@johndoe' })
  @IsOptional()
  @IsString()
  instagram?: string;
}

class PrivacySettingsDto {
  @ApiPropertyOptional({
    description: 'Visibilidade do perfil',
    enum: ['public', 'private', 'friends'],
    default: 'public',
  })
  @IsOptional()
  @IsEnum(['public', 'private', 'friends'])
  profileVisibility?: 'public' | 'private' | 'friends';

  @ApiPropertyOptional({
    description: 'Mostrar email publicamente',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  showEmail?: boolean;

  @ApiPropertyOptional({
    description: 'Mostrar telefone publicamente',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  showPhone?: boolean;

  @ApiPropertyOptional({ description: 'Permitir mensagens', default: true })
  @IsOptional()
  @IsBoolean()
  allowMessages?: boolean;
}

export class CreateProfileDto {
  @ApiPropertyOptional({
    description: 'Biografia do usuário',
    example: 'Desenvolvedor apaixonado por tecnologia',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: 'Bio deve ser uma string' })
  @MaxLength(500, { message: 'Bio deve ter no máximo 500 caracteres' })
  bio?: string;

  @ApiPropertyOptional({
    description: 'Localização do usuário',
    example: 'São Paulo, SP, Brasil',
  })
  @IsOptional()
  @IsString({ message: 'Localização deve ser uma string' })
  location?: string;

  @ApiPropertyOptional({
    description: 'Website pessoal',
    example: 'https://joaodasilva.dev',
  })
  @IsOptional()
  @IsUrl({}, { message: 'Website deve ter um formato válido' })
  website?: string;

  @ApiPropertyOptional({
    description: 'Empresa atual',
    example: 'Tech Corp',
  })
  @IsOptional()
  @IsString({ message: 'Empresa deve ser uma string' })
  company?: string;

  @ApiPropertyOptional({
    description: 'Cargo atual',
    example: 'Senior Developer',
  })
  @IsOptional()
  @IsString({ message: 'Posição deve ser uma string' })
  position?: string;

  @ApiPropertyOptional({
    description: 'Habilidades',
    example: ['JavaScript', 'TypeScript', 'Node.js'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: 'Skills deve ser um array' })
  @IsString({ each: true, message: 'Cada skill deve ser uma string' })
  skills?: string[];

  @ApiPropertyOptional({
    description: 'Interesses',
    example: ['Web Development', 'AI', 'Machine Learning'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: 'Interests deve ser um array' })
  @IsString({ each: true, message: 'Cada interesse deve ser uma string' })
  interests?: string[];

  @ApiPropertyOptional({
    description: 'Links das redes sociais',
    type: SocialLinksDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SocialLinksDto)
  socialLinks?: SocialLinksDto;

  @ApiPropertyOptional({
    description: 'Configurações de privacidade',
    type: PrivacySettingsDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PrivacySettingsDto)
  privacy?: PrivacySettingsDto;

  @ApiPropertyOptional({
    description: 'Preferências adicionais',
    example: { theme: 'dark', language: 'pt-BR' },
  })
  @IsOptional()
  @IsObject({ message: 'Preferences deve ser um objeto' })
  preferences?: Record<string, any>;
}
