import {
  ArrayUnique,
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UploadTrackDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  creatorUsername?: string;
}

export class FavoriteTrackDto {
  @IsUUID()
  trackId: string;
}

export class CreatePlaylistDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  trackIds?: string[];
}

export class UpdatePlaylistDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  trackIds?: string[];
}

export class CreateAlbumDto extends CreatePlaylistDto {}

export class UpdateAlbumDto extends UpdatePlaylistDto {}
