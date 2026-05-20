import { Test } from '@nestjs/testing';

import { StorageService } from '../../src/storage/storage.service';

import { MINIO_CLIENT } from '../../src/storage/storage.constants';

describe('StorageService', () => {
  let service: StorageService;

  const minioMock = {
    getObject: jest.fn(),

    statObject: jest.fn(),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        StorageService,

        {
          provide: MINIO_CLIENT,

          useValue: minioMock,
        },
      ],
    }).compile();

    service = moduleRef.get<StorageService>(StorageService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should get object', async () => {
    minioMock.getObject.mockResolvedValue('stream');

    const result = await service.getObject('music', 'track.mp3');

    expect(result).toBe('stream');

    expect(minioMock.getObject).toHaveBeenCalledWith('music', 'track.mp3');
  });

  it('should check object exists', async () => {
    minioMock.statObject.mockResolvedValue({});

    const exists = await service.objectExists('music', 'track.mp3');

    expect(exists).toBe(true);
  });

  it('should return false if object does not exist', async () => {
    minioMock.statObject.mockRejectedValue(new Error());

    const exists = await service.objectExists('music', 'track.mp3');

    expect(exists).toBe(false);
  });
});
