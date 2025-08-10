import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from '@infrastructure/database/repositories/user.repository';
import { CreateUserDto } from '@interfaces/dtos/user/create-user.dto';
import { UpdateUserDto } from '@interfaces/dtos/user/update-user.dto';
import { UserEntity } from '@core/domain/entities/user.entity';
import { IUserRepository } from '@application/user/user.module';

@Injectable()
export class UserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: UserRepository,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserEntity> {
    return this.userRepository.create(createUserDto);
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    filter?: Record<string, any>;
    sort?: Record<string, 1 | -1>;
  }) {
    return this.userRepository.findAll(options);
  }

  async findById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findByEmail(email);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserEntity> {
    const user = await this.userRepository.update(id, updateUserDto);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.userRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException('Usuário não encontrado');
    }
  }

  async count(filter?: Record<string, any>): Promise<number> {
    return this.userRepository.count(filter);
  }

  async exists(filter: Record<string, any>): Promise<boolean> {
    return this.userRepository.exists(filter);
  }
}
