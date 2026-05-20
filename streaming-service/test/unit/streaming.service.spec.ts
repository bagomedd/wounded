import { PassThrough } from 'stream';

import { Test } from '@nestjs/testing';

import { StreamingService } from '../../src/streaming/streaming.service';

import { StorageService } from '../../src/storage/storage.service';

describe('StreamingService', () => {
  let service: StreamingService;

  const storageMock = {
    objectExists: jest.fn(),

    getObject: jest.fn(),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        StreamingService,

        {
          provide: StorageService,

          useValue: storageMock,
        },
      ],
    }).compile();

    service = moduleRef.get<StreamingService>(StreamingService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should stream manifest', async () => {
    const stream = new PassThrough();

    storageMock.objectExists.mockResolvedValue(true);

    storageMock.getObject.mockResolvedValue(stream);

    const res = {
      setHeader: jest.fn(),
    } as any;

    stream.pipe = jest.fn();

    await service.streamManifest('123', res);

    expect(storageMock.objectExists).toHaveBeenCalled();

    expect(storageMock.getObject).toHaveBeenCalled();

    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'application/dash+xml',
    );
  });
});
