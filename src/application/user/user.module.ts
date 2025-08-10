import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserService } from './user.service';
import { UserController } from '@interfaces/controllers/user/user.controller';
import { User, UserSchema } from '@infrastructure/database/schemas/user.schema';
import { UserRepository } from '@infrastructure/database/repositories/user.repository';

export const IUserRepository = Symbol('IUserRepository');

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    {
      provide: IUserRepository,
      useClass: UserRepository,
    },
  ],
  exports: [UserService, UserRepository, IUserRepository],
})
export class UserModule {}
