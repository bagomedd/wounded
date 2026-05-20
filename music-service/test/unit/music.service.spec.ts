import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AudioProcessingService } from 'src/audio/audio-processing.service';
import { ObjectStorageService } from 'src/storage/object-storage.service';
import { AlbumEntity } from 'src/music/entities/album.entity';
import { FavoriteEntity } from 'src/music/entities/favorite.entity';
import { PlaylistEntity } from 'src/music/entities/playlist.entity';
import { TrackEntity } from 'src/music/entities/track.entity';
import { MusicService } from 'src/music/music.service';

const createRepositoryMock = () => ({
  create: jest.fn((entity?: unknown) => entity ?? {}),
  save: jest.fn((entity: unknown) => Promise.resolve(entity)),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  find: jest.fn(),
  findBy: jest.fn(),
  delete: jest.fn(),
});

describe('MusicService unit', () => {
  let musicService: MusicService;
  let trackRepository: ReturnType<typeof createRepositoryMock>;
  let favoriteRepository: ReturnType<typeof createRepositoryMock>;
  let audioProcessingService: jest.Mocked<AudioProcessingService>;
  let objectStorageService: jest.Mocked<ObjectStorageService>;

  beforeEach(async () => {
    trackRepository = createRepositoryMock();
    favoriteRepository = createRepositoryMock();
    audioProcessingService = {
      convertToDash: jest.fn(),
    } as unknown as jest.Mocked<AudioProcessingService>;
    objectStorageService = {
      uploadDirectory: jest.fn(),
      deletePrefix: jest.fn(),
      getBucketName: jest.fn().mockReturnValue('music-tracks'),
      getPublicUrl: jest
        .fn()
        .mockImplementation((key: string) => `http://localhost:9000/${key}`),
    } as unknown as jest.Mocked<ObjectStorageService>;

    const moduleRef = await Test.createTestingModule({
      providers: [
        MusicService,
        {
          provide: getRepositoryToken(TrackEntity),
          useValue: trackRepository,
        },
        {
          provide: getRepositoryToken(FavoriteEntity),
          useValue: favoriteRepository,
        },
        {
          provide: getRepositoryToken(PlaylistEntity),
          useValue: createRepositoryMock(),
        },
        {
          provide: getRepositoryToken(AlbumEntity),
          useValue: createRepositoryMock(),
        },
        {
          provide: AudioProcessingService,
          useValue: audioProcessingService,
        },
        {
          provide: ObjectStorageService,
          useValue: objectStorageService,
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('tmp/dash') },
        },
      ],
    }).compile();

    musicService = moduleRef.get(MusicService);
  });

  it('requires an audio file when uploading a track', async () => {
    await expect(
      musicService.uploadTrack('6a97f4d3-5e30-42b4-9f68-c7fae3bb3f6b', {
        title: 'Track',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('converts uploads to DASH and stores the manifest in object storage', async () => {
    audioProcessingService.convertToDash.mockResolvedValue({
      outputDir: 'tmp/dash/track-id',
      manifestPath: 'tmp/dash/track-id/manifest.mpd',
      manifestFileName: 'manifest.mpd',
    });

    await musicService.uploadTrack(
      '6a97f4d3-5e30-42b4-9f68-c7fae3bb3f6b',
      { title: 'Track' },
      {
        originalname: 'track.mp3',
        mimetype: 'audio/mpeg',
        size: 100,
        path: 'missing-source-file',
      },
    );

    expect(audioProcessingService.convertToDash.mock.calls).toHaveLength(1);
    expect(objectStorageService.uploadDirectory.mock.calls).toHaveLength(1);
    const savedTrack = trackRepository.save.mock.calls[0][0] as TrackEntity;

    expect(savedTrack.bucketName).toBe('music-tracks');
    expect(savedTrack.manifestObjectKey).toMatch(/manifest\.mpd$/);
    expect(savedTrack.manifestUrl).toMatch(/manifest\.mpd$/);
    expect(savedTrack.status).toBe('ready');
  });

  it('prevents adding the same track to favorites twice', async () => {
    trackRepository.findBy.mockResolvedValue([{ trackId: 'track-id' }]);
    favoriteRepository.findOne.mockResolvedValue({ trackId: 'track-id' });

    await expect(
      musicService.addFavorite('user-id', 'track-id'),
    ).rejects.toThrow(ConflictException);
  });

  it('throws not found when deleting a missing track', async () => {
    trackRepository.findOne.mockResolvedValue(null);

    await expect(
      musicService.deleteTrack('user-id', 'track-id'),
    ).rejects.toThrow(NotFoundException);
  });
});
