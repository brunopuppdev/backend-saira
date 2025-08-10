import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { UserEntity } from '@core/domain/entities/user.entity';
import { IUserRepositoryPort } from '@core/domain/ports/user.repository.port';

@Injectable()
export class UserRepository implements IUserRepositoryPort {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(userData: Partial<UserEntity>): Promise<UserEntity> {
    const user = new this.userModel(userData);
    const savedUser = await user.save();
    return this.mapToEntity(savedUser);
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.userModel.findById(id).exec();
    return user ? this.mapToEntity(user) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.userModel.findOne({ email }).exec();
    return user ? this.mapToEntity(user) : null;
  }

  async findAll(
    options: {
      page?: number;
      limit?: number;
      filter?: Record<string, any>;
      sort?: Record<string, 1 | -1>;
    } = {},
  ): Promise<{
    users: UserEntity[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 10,
      filter = {},
      sort = { createdAt: -1 },
    } = options;

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.userModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    return {
      users: users.map(user => this.mapToEntity(user)),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(
    id: string,
    userData: Partial<UserEntity>,
  ): Promise<UserEntity | null> {
    const user = await this.userModel
      .findByIdAndUpdate(id, userData, { new: true })
      .exec();

    return user ? this.mapToEntity(user) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  async count(filter: Record<string, any> = {}): Promise<number> {
    return this.userModel.countDocuments(filter).exec();
  }

  async exists(filter: Record<string, any>): Promise<boolean> {
    const count = await this.userModel.countDocuments(filter).limit(1).exec();
    return count > 0;
  }

  private mapToEntity(userDoc: UserDocument): UserEntity {
    return new UserEntity({
      id: userDoc.id as string,
      name: userDoc.name,
      email: userDoc.email,
      role: userDoc.role,
      isActive: userDoc.isActive,
      avatar: userDoc?.avatar,
      createdAt: userDoc.createdAt,
      phone: userDoc.phone,
      updatedAt: userDoc.updatedAt,
      password: userDoc?.password,
    });
  }
}
