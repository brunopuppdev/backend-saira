import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Profile, ProfileDocument } from '../schemas/profile.schema';

@Injectable()
export class ProfileRepository {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
  ) {}

  async create(profileData: Partial<Profile>): Promise<Profile> {
    const profile = new this.profileModel(profileData);
    return profile.save();
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.profileModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate('userId', 'name email avatar')
      .exec();
  }

  async findById(id: string): Promise<Profile | null> {
    return this.profileModel
      .findById(id)
      .populate('userId', 'name email avatar')
      .exec();
  }

  async update(
    userId: string,
    profileData: Partial<Profile>,
  ): Promise<Profile | null> {
    return this.profileModel
      .findOneAndUpdate({ userId: new Types.ObjectId(userId) }, profileData, {
        new: true,
        upsert: true,
      })
      .populate('userId', 'name email avatar')
      .exec();
  }

  async delete(userId: string): Promise<boolean> {
    const result = await this.profileModel
      .findOneAndDelete({ userId: new Types.ObjectId(userId) })
      .exec();
    return !!result;
  }

  async findBySkills(
    skills: string[],
    options: {
      page?: number;
      limit?: number;
    } = {},
  ): Promise<{
    profiles: Profile[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const filter = {
      skills: { $in: skills },
      'privacy.profileVisibility': 'public',
    };

    const [profiles, total] = await Promise.all([
      this.profileModel
        .find(filter)
        .populate('userId', 'name email avatar')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.profileModel.countDocuments(filter).exec(),
    ]);

    return {
      profiles,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async searchProfiles(
    query: string,
    options: {
      page?: number;
      limit?: number;
    } = {},
  ): Promise<{
    profiles: Profile[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const filter = {
      $and: [
        {
          $or: [
            { bio: { $regex: query, $options: 'i' } },
            { location: { $regex: query, $options: 'i' } },
            { company: { $regex: query, $options: 'i' } },
            { position: { $regex: query, $options: 'i' } },
            { skills: { $regex: query, $options: 'i' } },
          ],
        },
        { 'privacy.profileVisibility': 'public' },
      ],
    };

    const [profiles, total] = await Promise.all([
      this.profileModel
        .find(filter)
        .populate('userId', 'name email avatar')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.profileModel.countDocuments(filter).exec(),
    ]);

    return {
      profiles,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
