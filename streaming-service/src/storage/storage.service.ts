import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { MINIO_CLIENT } from './storage.constants';
import { type MinioClient } from './storage.types';

@Injectable()
export class StorageService {
  constructor(
    @Inject(MINIO_CLIENT)
    private readonly minioClient: MinioClient,
  ) {}

  async getObject(bucket: string, objectName: string) {
    try {
      return await this.minioClient.getObject(bucket, objectName);
    } catch {
      throw new NotFoundException('Object not found');
    }
  }

  async statObject(bucket: string, objectName: string) {
    try {
      return await this.minioClient.statObject(bucket, objectName);
    } catch {
      throw new NotFoundException('Object not found');
    }
  }

  async objectExists(bucket: string, objectName: string): Promise<boolean> {
    try {
      await this.minioClient.statObject(bucket, objectName);

      return true;
    } catch {
      return false;
    }
  }

  async findObjectBySuffix(
    bucket: string,
    suffix: string,
  ): Promise<string | null> {
    return new Promise((resolve, reject) => {
      let resolved = false;
      const stream = this.minioClient.listObjectsV2(bucket, '', true);

      stream.on('data', (item) => {
        if (resolved || !item.name || !item.name.endsWith(suffix)) {
          return;
        }

        resolved = true;
        stream.destroy();
        resolve(item.name);
      });

      stream.on('error', (error) => {
        if (!resolved) {
          reject(error);
        }
      });

      stream.on('end', () => {
        if (!resolved) {
          resolve(null);
        }
      });
    });
  }
}
