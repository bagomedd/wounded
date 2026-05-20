import { Test } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProfileService } from '../../src/profile/profile.service';
import { ProfileEntity } from '../../src/profile/profile.entity';

describe('ProfileService (integration)', () => {
  let service: ProfileService;
  let repo: Repository<ProfileEntity>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: 'localhost',
          port: 7103,
          username: 'admin',
          password: 'password',
          database: 'profiles-test',
          entities: [ProfileEntity],
          synchronize: true, // только для тестов
        }),
        TypeOrmModule.forFeature([ProfileEntity]),
      ],
      providers: [ProfileService],
    }).compile();

    service = moduleRef.get(ProfileService);
    repo = moduleRef.get<Repository<ProfileEntity>>(
      getRepositoryToken(ProfileEntity),
    );

    await repo.clear();
  });

  afterEach(async () => {
    await repo.clear();
  });

  // ------------------------
  // getUser
  // ------------------------

  it('should return null if user does not exist', async () => {
    const result = await service.getUser(
      '12345678-1234-1234-1234-a234567890ab',
    );

    expect(result).toBeNull();
  });

  it('should return user if exists', async () => {
    await repo.save({
      userId: '12345678-1234-1234-1234-1234567890ab',
      username: 'test',
    });

    const result = await service.getUser(
      '12345678-1234-1234-1234-1234567890ab',
    );

    expect(result).not.toBeNull();
    expect(result?.userId).toBe('12345678-1234-1234-1234-1234567890ab');
  });

  // ------------------------
  // createProfile
  // ------------------------

  it('should create profile in DB', async () => {
    const result = await service.createProfile({
      userId: '12345678-1234-1234-1234-1234567890ab',
      username: 'test',
    });

    const fromDb = await repo.findOne({
      where: { userId: '12345678-1234-1234-1234-1234567890ab' },
    });

    expect(fromDb).not.toBeNull();
    expect(fromDb?.username).toBe('test');
    expect(result.userId).toBe('12345678-1234-1234-1234-1234567890ab');
  });

  // ------------------------
  // updateProfile
  // ------------------------

  it('should update profile in DB', async () => {
    await repo.save({
      userId: '12345678-1234-1234-1234-1234567890ab',
      username: 'old',
    });

    await service.updateProfile({
      userId: '12345678-1234-1234-1234-1234567890ab',
      username: 'new',
    });

    const updated = await repo.findOne({
      where: { userId: '12345678-1234-1234-1234-1234567890ab' },
    });

    expect(updated?.username).toBe('new');
  });

  // ------------------------
  // deleteProfile
  // ------------------------

  it('should delete profile from DB', async () => {
    await repo.save({
      userId: '12345678-1234-1234-1234-1234567890ab',
      username: 'test',
    });

    await service.deleteProfile('12345678-1234-1234-1234-1234567890ab');

    const deleted = await repo.findOne({
      where: { userId: '12345678-1234-1234-1234-1234567890ab' },
    });

    expect(deleted).toBeNull();
  });
});
