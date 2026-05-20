import { PassThrough } from 'stream';

import { NotFoundException } from '@nestjs/common';

import { Test } from '@nestjs/testing';

import { StreamingService } from 'src/streaming/streaming.service';

import { StorageService } from 'src/storage/storage.service';

describe('StreamingService integration', () => {
  let streamingService: StreamingService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        StreamingService,

        {
          provide: StorageService,

          useValue: {
            objectExists: jest.fn(),

            getObject: jest.fn(),
          },
        },
      ],
    }).compile();

    streamingService = moduleRef.get<StreamingService>(StreamingService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('streams DASH manifest', async () => {
    const stream = new PassThrough();

    stream.end('<MPD></MPD>');

    const storageService = streamingService[
      'storageService'
    ] as jest.Mocked<StorageService>;

    storageService.objectExists.mockResolvedValue(true);

    storageService.getObject.mockResolvedValue(stream as any);

    const res = {
      setHeader: jest.fn(),
    } as any;

    stream.pipe = jest.fn();

    await streamingService.streamManifest('track-id', res);

    expect(storageService.objectExists).toHaveBeenCalledWith(
      'music',
      'dash/track-id/manifest.mpd',
    );

    expect(storageService.getObject).toHaveBeenCalledWith(
      'music',
      'dash/track-id/manifest.mpd',
    );

    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'application/dash+xml',
    );

    expect(stream.pipe).toHaveBeenCalledWith(res);
  });

  it('streams DASH segment', async () => {
    const stream = new PassThrough();

    stream.end('segment-data');

    const storageService = streamingService[
      'storageService'
    ] as jest.Mocked<StorageService>;

    storageService.objectExists.mockResolvedValue(true);

    storageService.getObject.mockResolvedValue(stream as any);

    const res = {
      setHeader: jest.fn(),
    } as any;

    stream.pipe = jest.fn();

    await streamingService.streamSegment(
      'track-id',
      'chunk-stream0-00001.m4s',
      res,
    );

    expect(storageService.objectExists).toHaveBeenCalledWith(
      'music',
      'dash/track-id/chunk-stream0-00001.m4s',
    );

    expect(storageService.getObject).toHaveBeenCalledWith(
      'music',
      'dash/track-id/chunk-stream0-00001.m4s',
    );

    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'video/iso.segment',
    );

    expect(stream.pipe).toHaveBeenCalledWith(res);
  });

  it('throws if manifest does not exist', async () => {
    const storageService = streamingService[
      'storageService'
    ] as jest.Mocked<StorageService>;

    storageService.objectExists.mockResolvedValue(false);

    const res = {
      setHeader: jest.fn(),
    } as any;

    await expect(
      streamingService.streamManifest('missing-track', res),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws if segment does not exist', async () => {
    const storageService = streamingService[
      'storageService'
    ] as jest.Mocked<StorageService>;

    storageService.objectExists.mockResolvedValue(false);

    const res = {
      setHeader: jest.fn(),
    } as any;

    await expect(
      streamingService.streamSegment('missing-track', 'segment.m4s', res),
    ).rejects.toThrow(NotFoundException);
  });
});
