import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { rm, unlink } from 'fs/promises';
import { join } from 'path';
import { In, Repository } from 'typeorm';
import { AudioProcessingService } from 'src/audio/audio-processing.service';
import { ObjectStorageService } from 'src/storage/object-storage.service';
import {
  CreateAlbumDto,
  CreatePlaylistDto,
  UpdateAlbumDto,
  UpdatePlaylistDto,
  UploadTrackDto,
} from './dto/music.dto';
import { AlbumEntity } from './entities/album.entity';
import { FavoriteEntity } from './entities/favorite.entity';
import { PlaylistEntity } from './entities/playlist.entity';
import { TrackEntity } from './entities/track.entity';

export type UploadedAudioFile = {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
};

@Injectable()
export class MusicService {
  constructor(
    @InjectRepository(TrackEntity)
    private readonly trackRepository: Repository<TrackEntity>,
    @InjectRepository(FavoriteEntity)
    private readonly favoriteRepository: Repository<FavoriteEntity>,
    @InjectRepository(PlaylistEntity)
    private readonly playlistRepository: Repository<PlaylistEntity>,
    @InjectRepository(AlbumEntity)
    private readonly albumRepository: Repository<AlbumEntity>,
    private readonly audioProcessingService: AudioProcessingService,
    private readonly objectStorageService: ObjectStorageService,
    private readonly configService: ConfigService,
  ) {}

  async uploadTrack(
    creatorId: string,
    dto: UploadTrackDto,
    file?: UploadedAudioFile,
  ): Promise<TrackEntity> {
    if (!file) {
      throw new BadRequestException('Audio file is required');
    }

    const trackId = randomUUID();
    const objectPrefix = `tracks/${creatorId}/${trackId}`;
    const dashOutputRoot =
      this.configService.get<string>('MUSIC_DASH_TMP_PATH') ?? 'tmp/dash';

    try {
      const dash = await this.audioProcessingService.convertToDash(
        file.path,
        dashOutputRoot,
        trackId,
      );
      await this.objectStorageService.uploadDirectory(
        dash.outputDir,
        objectPrefix,
      );

      const manifestObjectKey = `${objectPrefix}/${dash.manifestFileName}`;
      const track = this.trackRepository.create({
        trackId,
        title: dto.title,
        creatorId,
        creatorUsername: dto.creatorUsername ?? '',
        duration: 0,
        status: 'ready',
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        storagePath: objectPrefix,
        bucketName: this.objectStorageService.getBucketName(),
        objectPrefix,
        manifestObjectKey,
        manifestUrl: this.objectStorageService.getPublicUrl(manifestObjectKey),
      });

      return await this.trackRepository.save(track);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Unable to process audio file',
      );
    } finally {
      await unlink(file.path).catch(() => undefined);
      await rm(join(dashOutputRoot, trackId), {
        recursive: true,
        force: true,
      }).catch(() => undefined);
    }
  }

  async deleteTrack(creatorId: string, trackId: string): Promise<void> {
    const track = await this.trackRepository.findOne({
      where: { trackId, creatorId },
    });

    if (!track) {
      throw new NotFoundException('Track not found');
    }

    await this.trackRepository.delete({ trackId });
    await this.favoriteRepository.delete({ trackId });
    await this.removeTrackFromCollections(trackId);
    await this.objectStorageService
      .deletePrefix(track.objectPrefix)
      .catch(() => undefined);
  }

  async getUploads(userId: string): Promise<TrackEntity[]> {
    return this.trackRepository.find({
      where: { creatorId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async addFavorite(userId: string, trackId: string): Promise<FavoriteEntity> {
    await this.ensureTracksExist([trackId]);

    const existing = await this.favoriteRepository.findOne({
      where: { userId, trackId },
    });

    if (existing) {
      throw new ConflictException('Track is already in favorites');
    }

    return this.favoriteRepository.save(
      this.favoriteRepository.create({ userId, trackId }),
    );
  }

  async getFavorites(userId: string): Promise<TrackEntity[]> {
    const favorites = await this.favoriteRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    const trackIds = favorites.map((favorite) => favorite.trackId);

    if (trackIds.length === 0) {
      return [];
    }

    return this.trackRepository.findBy({ trackId: In(trackIds) });
  }

  async deleteFavorite(userId: string, trackId: string): Promise<void> {
    const result = await this.favoriteRepository.delete({ userId, trackId });

    if (!result.affected) {
      throw new NotFoundException('Favorite not found');
    }
  }

  async createPlaylist(
    creatorId: string,
    dto: CreatePlaylistDto,
  ): Promise<PlaylistEntity> {
    const trackIds = dto.trackIds ?? [];
    await this.ensureTracksExist(trackIds);

    return this.playlistRepository.save(
      this.playlistRepository.create({
        title: dto.title,
        description: dto.description ?? null,
        creatorId,
        trackIds,
      }),
    );
  }

  async getPlaylist(playlistId: string): Promise<PlaylistEntity> {
    const playlist = await this.playlistRepository.findOneBy({ playlistId });

    if (!playlist) {
      throw new NotFoundException('Playlist not found');
    }

    return playlist;
  }

  async getPlaylists(userId: string): Promise<PlaylistEntity[]> {
    return this.playlistRepository.find({
      where: { creatorId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async updatePlaylist(
    creatorId: string,
    playlistId: string,
    dto: UpdatePlaylistDto,
  ): Promise<PlaylistEntity> {
    const playlist = await this.playlistRepository.findOne({
      where: { playlistId, creatorId },
    });

    if (!playlist) {
      throw new NotFoundException('Playlist not found');
    }

    if (dto.trackIds) {
      await this.ensureTracksExist(dto.trackIds);
    }

    Object.assign(playlist, {
      ...dto,
      description: dto.description ?? playlist.description,
      trackIds: dto.trackIds ?? playlist.trackIds,
    });

    return this.playlistRepository.save(playlist);
  }

  async deletePlaylist(creatorId: string, playlistId: string): Promise<void> {
    const result = await this.playlistRepository.delete({
      creatorId,
      playlistId,
    });

    if (!result.affected) {
      throw new NotFoundException('Playlist not found');
    }
  }

  async createAlbum(
    creatorId: string,
    dto: CreateAlbumDto,
  ): Promise<AlbumEntity> {
    const trackIds = dto.trackIds ?? [];
    await this.ensureTracksExist(trackIds);

    return this.albumRepository.save(
      this.albumRepository.create({
        title: dto.title,
        description: dto.description ?? null,
        creatorId,
        trackIds,
      }),
    );
  }

  async getAlbum(albumId: string): Promise<AlbumEntity> {
    const album = await this.albumRepository.findOneBy({ albumId });

    if (!album) {
      throw new NotFoundException('Album not found');
    }

    return album;
  }

  async getAlbums(userId: string): Promise<AlbumEntity[]> {
    return this.albumRepository.find({
      where: { creatorId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateAlbum(
    creatorId: string,
    albumId: string,
    dto: UpdateAlbumDto,
  ): Promise<AlbumEntity> {
    const album = await this.albumRepository.findOne({
      where: { albumId, creatorId },
    });

    if (!album) {
      throw new NotFoundException('Album not found');
    }

    if (dto.trackIds) {
      await this.ensureTracksExist(dto.trackIds);
    }

    Object.assign(album, {
      ...dto,
      description: dto.description ?? album.description,
      trackIds: dto.trackIds ?? album.trackIds,
    });

    return this.albumRepository.save(album);
  }

  async deleteAlbum(creatorId: string, albumId: string): Promise<void> {
    const result = await this.albumRepository.delete({ creatorId, albumId });

    if (!result.affected) {
      throw new NotFoundException('Album not found');
    }
  }

  private async ensureTracksExist(trackIds: string[]): Promise<void> {
    if (trackIds.length === 0) {
      return;
    }

    const tracks = await this.trackRepository.findBy({ trackId: In(trackIds) });

    if (tracks.length !== trackIds.length) {
      throw new BadRequestException('One or more tracks do not exist');
    }
  }

  private async removeTrackFromCollections(trackId: string): Promise<void> {
    const [playlists, albums] = await Promise.all([
      this.playlistRepository.find(),
      this.albumRepository.find(),
    ]);

    await Promise.all([
      ...playlists
        .filter((playlist) => playlist.trackIds.includes(trackId))
        .map((playlist) => {
          playlist.trackIds = playlist.trackIds.filter((id) => id !== trackId);
          return this.playlistRepository.save(playlist);
        }),
      ...albums
        .filter((album) => album.trackIds.includes(trackId))
        .map((album) => {
          album.trackIds = album.trackIds.filter((id) => id !== trackId);
          return this.albumRepository.save(album);
        }),
    ]);
  }
}
