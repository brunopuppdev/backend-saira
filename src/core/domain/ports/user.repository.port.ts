import { UserEntity } from '../entities/user.entity';

export interface IUserRepositoryPort {
  create(userData: Partial<UserEntity>): Promise<UserEntity>;
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findAll(options?: {
    page?: number;
    limit?: number;
    filter?: Record<string, any>;
    sort?: Record<string, 1 | -1>;
  }): Promise<{
    users: UserEntity[];
    total: number;
    page: number;
    totalPages: number;
  }>;
  update(id: string, userData: Partial<UserEntity>): Promise<UserEntity | null>;
  delete(id: string): Promise<boolean>;
  count(filter?: Record<string, any>): Promise<number>;
  exists(filter: Record<string, any>): Promise<boolean>;
}
