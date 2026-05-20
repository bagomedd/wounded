import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ProfileEntity } from './profile.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProfileData, UpdateProfileData } from './types/profile';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(ProfileEntity)
    private readonly profileRepository: Repository<ProfileEntity>,
  ) {}

  async getUser(userId: string): Promise<ProfileEntity | null> {
    return this.profileRepository.findOne({
      where: { userId },
    });
  }

  async createProfile(
    createProfileData: CreateProfileData,
  ): Promise<ProfileEntity> {
    const createdProfile = this.profileRepository.create(createProfileData);

    return this.profileRepository.save(createdProfile);
  }

  async updateProfile(updateProfileData: UpdateProfileData) {
    return this.profileRepository.update(
      { userId: updateProfileData.userId },
      updateProfileData,
    );
  }

  async deleteProfile(userId: string) {
    return this.profileRepository.delete({ userId });
  }
}
