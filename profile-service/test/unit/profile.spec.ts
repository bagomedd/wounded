import { ProfileService } from '../../src/profile/profile.service';
import { Repository } from 'typeorm';
import { ProfileEntity } from '../../src/profile/profile.entity';
import {
  CreateProfileData,
  UpdateProfileData,
} from '../../src/profile/types/profile';

describe('ProfileService', () => {
  let service: ProfileService;

  let repo: jest.Mocked<Repository<ProfileEntity>>;

  beforeEach(() => {
    repo = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    service = new ProfileService(repo);
  });

  // ------------------------
  // getUser
  // ------------------------

  it('should return profile if exists', async () => {
    const profile = { userId: '1', username: 'test' } as ProfileEntity;

    repo.findOne.mockResolvedValue(profile);

    const result = await service.getUser('1');

    expect(repo.findOne).toHaveBeenCalledWith({
      where: { userId: '1' },
    });

    expect(result).toEqual(profile);
  });

  it('should return null if profile not found', async () => {
    repo.findOne.mockResolvedValue(null);

    const result = await service.getUser('1');

    expect(result).toBeNull();
  });

  // ------------------------
  // createProfile
  // ------------------------

  it('should create and save profile', async () => {
    const data: CreateProfileData = {
      userId: '1',
      username: 'test',
    };

    const created = { ...data } as ProfileEntity;

    repo.create.mockReturnValue(created);
    repo.save.mockResolvedValue(created);

    const result = await service.createProfile(data);

    expect(repo.create).toHaveBeenCalledWith(data);
    expect(repo.save).toHaveBeenCalledWith(created);
    expect(result).toEqual(created);
  });

  // ------------------------
  // updateProfile
  // ------------------------

  it('should update profile', async () => {
    const data: UpdateProfileData = {
      userId: '1',
      username: 'updated',
    };

    repo.update.mockResolvedValue({ affected: 1 } as any);

    const result = await service.updateProfile(data);

    expect(repo.update).toHaveBeenCalledWith({ userId: '1' }, data);

    expect(result).toEqual({ affected: 1 });
  });

  // ------------------------
  // deleteProfile
  // ------------------------

  it('should delete profile by userId', async () => {
    repo.delete.mockResolvedValue({ affected: 1 } as any);

    const result = await service.deleteProfile('1');

    expect(repo.delete).toHaveBeenCalledWith({ userId: '1' });
    expect(result).toEqual({ affected: 1 });
  });
});
