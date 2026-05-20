import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';
import { createReadStream } from 'fs';
import { readdir, stat } from 'fs/promises';
import { join, relative } from 'path';

@Injectable()
export class ObjectStorageService implements OnModuleInit {
  private readonly client: Client;
  private readonly bucketName: string;
  private readonly publicEndpoint: string;

  constructor(private readonly configService: ConfigService) {
    const endPoint = this.configService.getOrThrow<string>('MINIO_ENDPOINT');
    const port = Number(this.configService.getOrThrow<string>('MINIO_PORT'));
    const useSSL = this.configService.get<string>('MINIO_USE_SSL') === 'true';

    this.bucketName = this.configService.getOrThrow<string>('MINIO_BUCKET');
    this.publicEndpoint =
      this.configService.get<string>('MINIO_PUBLIC_ENDPOINT') ??
      `${useSSL ? 'https' : 'http'}://${endPoint}:${port}`;

    this.client = new Client({
      endPoint,
      port,
      useSSL,
      accessKey: this.configService.getOrThrow<string>('MINIO_ACCESS_KEY'),
      secretKey: this.configService.getOrThrow<string>('MINIO_SECRET_KEY'),
    });
  }

  async onModuleInit(): Promise<void> {
    await this.ensureBucket();
  }

  getBucketName(): string {
    return this.bucketName;
  }

  getPublicUrl(objectKey: string): string {
    return `${this.publicEndpoint}/${this.bucketName}/${objectKey}`;
  }

  async uploadDirectory(
    directory: string,
    objectPrefix: string,
  ): Promise<void> {
    const files = await this.collectFiles(directory);

    await Promise.all(
      files.map(async (filePath) => {
        const objectKey = `${objectPrefix}/${relative(directory, filePath)}`;
        await this.client.putObject(
          this.bucketName,
          objectKey,
          createReadStream(filePath),
        );
      }),
    );
  }

  async deletePrefix(objectPrefix: string): Promise<void> {
    const objects = await new Promise<string[]>((resolve, reject) => {
      const objectNames: string[] = [];
      const stream = this.client.listObjectsV2(
        this.bucketName,
        objectPrefix,
        true,
      );

      stream.on('data', (item) => {
        if (item.name) {
          objectNames.push(item.name);
        }
      });
      stream.on('error', reject);
      stream.on('end', () => resolve(objectNames));
    });

    await Promise.all(
      objects.map((objectName) =>
        this.client.removeObject(this.bucketName, objectName),
      ),
    );
  }

  private async ensureBucket(): Promise<void> {
    const exists = await this.client.bucketExists(this.bucketName);

    if (!exists) {
      await this.client.makeBucket(this.bucketName);
    }

    await this.client.setBucketPolicy(
      this.bucketName,
      JSON.stringify({
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: ['*'] },
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${this.bucketName}/*`],
          },
        ],
      }),
    );
  }

  private async collectFiles(directory: string): Promise<string[]> {
    const entries = await readdir(directory);
    const files = await Promise.all(
      entries.map(async (entry) => {
        const entryPath = join(directory, entry);
        const entryStat = await stat(entryPath);

        if (entryStat.isDirectory()) {
          return this.collectFiles(entryPath);
        }

        return [entryPath];
      }),
    );

    return files.flat();
  }
}
