import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';

import { StorageService } from './storage.service';
import { MINIO_CLIENT } from './storage.constants';

@Global()
@Module({
  providers: [
    {
      provide: MINIO_CLIENT,
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => {
        return new Client({
          endPoint: configService.getOrThrow<string>('MINIO_ENDPOINT'),

          port: configService.getOrThrow<number>('MINIO_PORT'),

          accessKey: configService.getOrThrow<string>('MINIO_ACCESS_KEY'),

          secretKey: configService.getOrThrow<string>('MINIO_SECRET_KEY'),

          useSSL: false,
        });
      },
    },

    StorageService,
  ],

  exports: [StorageService],
})
export class StorageModule {}
