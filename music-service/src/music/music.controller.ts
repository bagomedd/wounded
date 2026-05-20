import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from 'src/auth/auth.guard';
import type { RequestWithUser } from 'src/auth/auth.guard';
import {
  CreateAlbumDto,
  CreatePlaylistDto,
  FavoriteTrackDto,
  UpdateAlbumDto,
  UpdatePlaylistDto,
  UploadTrackDto,
} from './dto/music.dto';
import { MusicService } from './music.service';
import type { UploadedAudioFile } from './music.service';

const AUDIO_UPLOAD_OPTIONS = {
  dest: process.env.MUSIC_TMP_PATH ?? 'tmp/uploads',
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
  fileFilter: (
    _request: unknown,
    file: UploadedAudioFile,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    const allowedMimeTypes = new Set([
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/wave',
      'audio/x-wav',
    ]);

    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(
        new BadRequestException('Only mp3 and wav files are allowed'),
        false,
      );
      return;
    }

    callback(null, true);
  },
};

@Controller('music')
@UseGuards(AuthGuard)
export class MusicController {
  constructor(private readonly musicService: MusicService) {}

  @Post('uploads')
  @UseInterceptors(FileInterceptor('file', AUDIO_UPLOAD_OPTIONS))
  uploadTrack(
    @Req() request: RequestWithUser,
    @Body() dto: UploadTrackDto,
    @UploadedFile() file?: UploadedAudioFile,
  ) {
    return this.musicService.uploadTrack(request.user.userId, dto, file);
  }

  @Delete('uploads/:trackId')
  @HttpCode(204)
  deleteTrack(
    @Req() request: RequestWithUser,
    @Param('trackId', ParseUUIDPipe) trackId: string,
  ) {
    return this.musicService.deleteTrack(request.user.userId, trackId);
  }

  @Get('me/uploads')
  async getMyUploads(@Req() request: RequestWithUser) {
    const tracks = await this.musicService.getUploads(request.user.userId);
    return { tracks };
  }

  @Get(':userId/uploads')
  async getUserUploads(@Param('userId', ParseUUIDPipe) userId: string) {
    const tracks = await this.musicService.getUploads(userId);
    return { tracks };
  }

  @Post('me/favorites')
  addFavorite(@Req() request: RequestWithUser, @Body() dto: FavoriteTrackDto) {
    return this.musicService.addFavorite(request.user.userId, dto.trackId);
  }

  @Get('me/favorites')
  async getMyFavorites(@Req() request: RequestWithUser) {
    const tracks = await this.musicService.getFavorites(request.user.userId);
    return { tracks };
  }

  @Delete('me/favorites/:trackId')
  @HttpCode(204)
  deleteFavorite(
    @Req() request: RequestWithUser,
    @Param('trackId', ParseUUIDPipe) trackId: string,
  ) {
    return this.musicService.deleteFavorite(request.user.userId, trackId);
  }

  @Get(':userId/favorites')
  async getUserFavorites(@Param('userId', ParseUUIDPipe) userId: string) {
    const tracks = await this.musicService.getFavorites(userId);
    return { tracks };
  }

  @Post('playlists')
  createPlaylist(
    @Req() request: RequestWithUser,
    @Body() dto: CreatePlaylistDto,
  ) {
    return this.musicService.createPlaylist(request.user.userId, dto);
  }

  @Patch('playlists/:playlistId')
  updatePlaylist(
    @Req() request: RequestWithUser,
    @Param('playlistId', ParseUUIDPipe) playlistId: string,
    @Body() dto: UpdatePlaylistDto,
  ) {
    return this.musicService.updatePlaylist(
      request.user.userId,
      playlistId,
      dto,
    );
  }

  @Get('playlists/:playlistId')
  getPlaylist(@Param('playlistId', ParseUUIDPipe) playlistId: string) {
    return this.musicService.getPlaylist(playlistId);
  }

  @Delete('playlists/:playlistId')
  @HttpCode(204)
  deletePlaylist(
    @Req() request: RequestWithUser,
    @Param('playlistId', ParseUUIDPipe) playlistId: string,
  ) {
    return this.musicService.deletePlaylist(request.user.userId, playlistId);
  }

  @Get('me/playlists')
  async getMyPlaylists(@Req() request: RequestWithUser) {
    const playlists = await this.musicService.getPlaylists(request.user.userId);
    return { playlists };
  }

  @Get(':userId/playlists')
  async getUserPlaylists(@Param('userId', ParseUUIDPipe) userId: string) {
    const playlists = await this.musicService.getPlaylists(userId);
    return { playlists };
  }

  @Post('albums')
  createAlbum(@Req() request: RequestWithUser, @Body() dto: CreateAlbumDto) {
    return this.musicService.createAlbum(request.user.userId, dto);
  }

  @Patch('albums/:albumId')
  updateAlbum(
    @Req() request: RequestWithUser,
    @Param('albumId', ParseUUIDPipe) albumId: string,
    @Body() dto: UpdateAlbumDto,
  ) {
    return this.musicService.updateAlbum(request.user.userId, albumId, dto);
  }

  @Get('albums/:albumId')
  getAlbum(@Param('albumId', ParseUUIDPipe) albumId: string) {
    return this.musicService.getAlbum(albumId);
  }

  @Delete('albums/:albumId')
  @HttpCode(204)
  deleteAlbum(
    @Req() request: RequestWithUser,
    @Param('albumId', ParseUUIDPipe) albumId: string,
  ) {
    return this.musicService.deleteAlbum(request.user.userId, albumId);
  }

  @Get('me/albums')
  async getMyAlbums(@Req() request: RequestWithUser) {
    const albums = await this.musicService.getAlbums(request.user.userId);
    return { albums };
  }

  @Get(':userId/albums')
  async getUserAlbums(@Param('userId', ParseUUIDPipe) userId: string) {
    const albums = await this.musicService.getAlbums(userId);
    return { albums };
  }
}
