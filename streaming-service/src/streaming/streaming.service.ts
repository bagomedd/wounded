import { Injectable, NotFoundException } from '@nestjs/common';
import { dirname } from 'path';

import { Response } from 'express';

import { StorageService } from '../storage/storage.service';

@Injectable()
export class StreamingService {
  private readonly bucket = 'music-tracks';
  private readonly trackPrefixCache = new Map<string, string>();

  constructor(private readonly storageService: StorageService) {}

  async streamManifest(trackId: string, res: Response) {
    const objectName = await this.resolveManifestObjectName(trackId);

    const stream = await this.storageService.getObject(this.bucket, objectName);

    res.setHeader('Content-Type', 'application/dash+xml');

    stream.pipe(res);
  }

  async streamSegment(trackId: string, segment: string, res: Response) {
    const prefix = await this.resolveTrackPrefix(trackId);
    const objectName = `${prefix}/${segment}`;

    const exists = await this.storageService.objectExists(
      this.bucket,
      objectName,
    );

    if (!exists) {
      throw new NotFoundException('Segment not found');
    }

    const stream = await this.storageService.getObject(this.bucket, objectName);

    res.setHeader('Content-Type', 'video/iso.segment');

    stream.pipe(res);
  }

  private async resolveManifestObjectName(trackId: string): Promise<string> {
    const prefix = await this.resolveTrackPrefix(trackId);
    return `${prefix}/manifest.mpd`;
  }

  private async resolveTrackPrefix(trackId: string): Promise<string> {
    const cachedPrefix = this.trackPrefixCache.get(trackId);

    if (cachedPrefix) {
      return cachedPrefix;
    }

    const defaultPrefix = `dash/${trackId}`;
    const defaultManifestObjectName = `${defaultPrefix}/manifest.mpd`;
    const hasDefaultManifest = await this.storageService.objectExists(
      this.bucket,
      defaultManifestObjectName,
    );

    if (hasDefaultManifest) {
      this.trackPrefixCache.set(trackId, defaultPrefix);
      return defaultPrefix;
    }

    const manifestObjectName = await this.storageService.findObjectBySuffix(
      this.bucket,
      `/${trackId}/manifest.mpd`,
    );

    if (!manifestObjectName) {
      throw new NotFoundException('Manifest not found');
    }

    const resolvedPrefix = dirname(manifestObjectName);
    this.trackPrefixCache.set(trackId, resolvedPrefix);
    return resolvedPrefix;
  }
}
