import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StorageModule } from './storage/storage.module';
import { AuthModule } from './auth/auth.module';
import { StreamingModule } from './streaming/streaming.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    StorageModule,
    AuthModule,
    StreamingModule,
  ],
})
export class AppModule {}
