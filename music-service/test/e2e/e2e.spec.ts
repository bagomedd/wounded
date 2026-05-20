import {
  ExecutionContext,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthGuard } from 'src/auth/auth.guard';
import { AuthModule } from 'src/auth/auth.module';
import { AudioProcessingService } from 'src/audio/audio-processing.service';
import { AlbumEntity } from 'src/music/entities/album.entity';
import { FavoriteEntity } from 'src/music/entities/favorite.entity';
import { PlaylistEntity } from 'src/music/entities/playlist.entity';
import { TrackEntity } from 'src/music/entities/track.entity';
import { MusicModule } from 'src/music/music.module';
import { ObjectStorageService } from 'src/storage/object-storage.service';
import { Repository } from 'typeorm';
import { ConfigModule } from '@nestjs/config';

const userId = '6a97f4d3-5e30-42b4-9f68-c7fae3bb3f6b';

type RequestWithUser = {
  user?: { userId: string };
};

type UploadTrackResponse = {
  trackId?: string;
  manifestUrl?: string;
};

type PlaylistResponse = {
  playlistId?: string;
  trackIds?: string[];
};

describe('MusicController e2e', () => {
  let app: INestApplication;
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
        AuthModule,
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        MusicModule,
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext): boolean => {
          const httpRequest = context
            .switchToHttp()
            .getRequest<RequestWithUser>();
          httpRequest.user = { userId };
          return true;
        },
      })
      .overrideProvider(AudioProcessingService)
      .useValue({
        convertToDash: jest.fn().mockResolvedValue({
          outputDir: 'tmp/dash/track-id',
          manifestPath: 'tmp/dash/track-id/manifest.mpd',
          manifestFileName: 'manifest.mpd',
        }),
      })
      .overrideProvider(ObjectStorageService)
      .useValue({
        uploadDirectory: jest.fn().mockResolvedValue(undefined),
        deletePrefix: jest.fn().mockResolvedValue(undefined),
        getBucketName: jest.fn().mockReturnValue('music-tracks-test'),
        getPublicUrl: jest
          .fn()
          .mockImplementation(
            (key: string) => `http://localhost:9000/music/${key}`,
          ),
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );

    trackRepository = moduleRef.get(getRepositoryToken(TrackEntity));
    favoriteRepository = moduleRef.get(getRepositoryToken(FavoriteEntity));
    playlistRepository = moduleRef.get(getRepositoryToken(PlaylistEntity));
    albumRepository = moduleRef.get(getRepositoryToken(AlbumEntity));

    await app.init();
  });

  beforeEach(async () => {
    await favoriteRepository.clear();
    await playlistRepository.clear();
    await albumRepository.clear();
    await trackRepository.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('uploads a track and returns a DASH manifest URL', async () => {
    const server = app.getHttpServer() as App;

    await request(server)
      .post('/music/uploads')
      .field('title', 'Track')
      .attach('file', Buffer.from('fake audio'), {
        filename: 'track.mp3',
        contentType: 'audio/mpeg',
      })
      .expect(201)
      .expect((response) => {
        const body = response.body as UploadTrackResponse;
        expect(body.trackId).toBeDefined();
        expect(body.manifestUrl).toContain('manifest.mpd');
      });
  });

  it('creates a playlist for uploaded tracks', async () => {
    const track = await saveTrack(trackRepository);

    const server = app.getHttpServer() as App;

    await request(server)
      .post('/music/playlists')
      .send({ title: 'Playlist', trackIds: [track.trackId] })
      .expect(201)
      .expect((response) => {
        const body = response.body as PlaylistResponse;
        expect(body.playlistId).toBeDefined();
        expect(body.trackIds).toEqual([track.trackId]);
      });
  });

  it('adds a track to favorites and rejects duplicates', async () => {
    const track = await saveTrack(trackRepository);

    const server = app.getHttpServer() as App;

    await request(server)
      .post('/music/me/favorites')
      .send({ trackId: track.trackId })
      .expect(201);

    await request(server)
      .post('/music/me/favorites')
      .send({ trackId: track.trackId })
      .expect(409);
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
