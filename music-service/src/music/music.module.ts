import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MusicController } from './music.controller';
import { MusicService } from './music.service';
import { AlbumEntity } from './entities/album.entity';
import { FavoriteEntity } from './entities/favorite.entity';
import { PlaylistEntity } from './entities/playlist.entity';
import { TrackEntity } from './entities/track.entity';
import { AudioModule } from 'src/audio/audio.module';
import { StorageModule } from 'src/storage/storage.module';

@Module({
  imports: [
    AudioModule,
    StorageModule,
    TypeOrmModule.forFeature([
      TrackEntity,
      FavoriteEntity,
      PlaylistEntity,
      AlbumEntity,
    ]),
  ],
  controllers: [MusicController],
  providers: [MusicService],
})
export class MusicModule {}
