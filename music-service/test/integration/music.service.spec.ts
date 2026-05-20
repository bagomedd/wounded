import { BadRequestException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { AudioProcessingService } from 'src/audio/audio-processing.service';
import { AlbumEntity } from 'src/music/entities/album.entity';
import { FavoriteEntity } from 'src/music/entities/favorite.entity';
import { PlaylistEntity } from 'src/music/entities/playlist.entity';
import { TrackEntity } from 'src/music/entities/track.entity';
import { MusicService } from 'src/music/music.service';
import { ObjectStorageService } from 'src/storage/object-storage.service';
import { Repository } from 'typeorm';

const userId = '6a97f4d3-5e30-42b4-9f68-c7fae3bb3f6b';

describe('MusicService integration', () => {
  let musicService: MusicService;
  let trackRepository: Repository<TrackEntity>;
  let favoriteRepository: Repository<FavoriteEntity>;
  let playlistRepository: Repository<PlaylistEntity>;
  let albumRepository: Repository<AlbumEntity>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: 'localhost',
          port: 7104,
          username: 'admin',
          password: 'password',
          database: 'music-test',
          entities: [TrackEntity, FavoriteEntity, PlaylistEntity, AlbumEntity],
          synchronize: true,
          dropSchema: true,
        }),
        TypeOrmModule.forFeature([
          TrackEntity,
          FavoriteEntity,
          PlaylistEntity,
          AlbumEntity,
        ]),
      ],
      providers: [
        MusicService,
        {
          provide: AudioProcessingService,
          useValue: {
            convertToDash: jest.fn().mockResolvedValue({
              outputDir: 'tmp/dash/track-id',
              manifestPath: 'tmp/dash/track-id/manifest.mpd',
              manifestFileName: 'manifest.mpd',
            }),
          },
        },
        {
          provide: ObjectStorageService,
          useValue: {
            uploadDirectory: jest.fn().mockResolvedValue(undefined),
            deletePrefix: jest.fn().mockResolvedValue(undefined),
            getBucketName: jest.fn().mockReturnValue('music-tracks-test'),
            getPublicUrl: jest
              .fn()
              .mockImplementation(
                (key: string) => `http://localhost:9000/music/${key}`,
              ),
          },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('tmp/dash') },
        },
      ],
    }).compile();

    musicService = moduleRef.get(MusicService);
    trackRepository = moduleRef.get(getRepositoryToken(TrackEntity));
    favoriteRepository = moduleRef.get(getRepositoryToken(FavoriteEntity));
    playlistRepository = moduleRef.get(getRepositoryToken(PlaylistEntity));
    albumRepository = moduleRef.get(getRepositoryToken(AlbumEntity));
  });

  beforeEach(async () => {
    await favoriteRepository.clear();
    await playlistRepository.clear();
    await albumRepository.clear();
    await trackRepository.clear();
  });

  it('creates playlists only with existing tracks', async () => {
    const track = await saveTrack(trackRepository);

    const playlist = await musicService.createPlaylist(userId, {
      title: 'My playlist',
      trackIds: [track.trackId],
    });

    expect(playlist.playlistId).toBeDefined();
    expect(playlist.trackIds).toEqual([track.trackId]);
  });

  it('rejects playlists with missing tracks', async () => {
    await expect(
      musicService.createPlaylist(userId, {
        title: 'Missing',
        trackIds: ['aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents duplicate favorites', async () => {
    const track = await saveTrack(trackRepository);

    await musicService.addFavorite(userId, track.trackId);

    await expect(
      musicService.addFavorite(userId, track.trackId),
    ).rejects.toThrow(ConflictException);
  });
});

async function saveTrack(
  trackRepository: Repository<TrackEntity>,
): Promise<TrackEntity> {
  return trackRepository.save(
    trackRepository.create({
      title: 'Track',
      creatorId: userId,
      creatorUsername: null,
      duration: 0,
      status: 'ready',
      originalName: 'track.mp3',
      mimeType: 'audio/mpeg',
      size: 100,
      storagePath: 'tracks/user/track',
      bucketName: 'music-tracks-test',
      objectPrefix: 'tracks/user/track',
      manifestObjectKey: 'tracks/user/track/manifest.mpd',
      manifestUrl: 'http://localhost:9000/music/manifest.mpd',
    }),
  );
}
