import { Module } from '@nestjs/common';

import { StreamingController } from './streaming.controller';
import { StreamingService } from './streaming.service';

import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [StreamingController],
  providers: [StreamingService],
})
export class StreamingModule {}
