import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StreamingModule } from 'src/streaming/streaming.module';
import { StorageService } from 'src/storage/storage.service';
import { AuthModule } from 'src/auth/auth.module';

describe('StreamingController e2e', () => {
  let app: INestApplication;

  const userId = '6a97f4d3-5e30-42b4-9f68-c7fae3bb3f6b';

  const storageMock = {
    objectExists: jest.fn(),
    getObject: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        AuthModule,
        StreamingModule,
      ],
    })
      .overrideProvider(StorageService)
      .useValue(storageMock)
      .compile();

    app = moduleRef.createNestApplication();

    await app.init();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('streams DASH manifest', async () => {
    storageMock.objectExists.mockResolvedValue(true);

    storageMock.getObject.mockResolvedValue(streamFromString('<MPD></MPD>'));

    const server = app.getHttpServer() as App;

    await request(server)
      .get('/stream/dash/track-id/manifest.mpd')
      .expect(200)
      .expect((res) => {
        expect(res.text).toContain('<MPD>');
      });

    expect(storageMock.objectExists).toHaveBeenCalledWith(
      'music',
      'dash/track-id/manifest.mpd',
    );
  });

  it('streams DASH segment', async () => {
    storageMock.objectExists.mockResolvedValue(true);

    storageMock.getObject.mockResolvedValue(streamFromString('segment-data'));

    const server = app.getHttpServer() as App;

    await request(server)
      .get('/stream/dash/track-id/chunk-stream0-00001.m4s')
      .expect(200);

    expect(storageMock.getObject).toHaveBeenCalledWith(
      'music',
      'dash/track-id/chunk-stream0-00001.m4s',
    );
  });

  it('returns 404 when manifest is missing', async () => {
    storageMock.objectExists.mockResolvedValue(false);

    const server = app.getHttpServer() as App;

    await request(server).get('/stream/dash/missing/manifest.mpd').expect(404);
  });

  it('returns 404 when segment is missing', async () => {
    storageMock.objectExists.mockResolvedValue(false);

    const server = app.getHttpServer() as App;

    await request(server).get('/stream/dash/track-id/missing.m4s').expect(404);
  });
});

function streamFromString(data: string) {
  const { PassThrough } = require('stream');
  const stream = new PassThrough();
  stream.end(data);
  return stream;
}
