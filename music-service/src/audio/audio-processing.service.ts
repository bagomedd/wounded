import { Injectable } from '@nestjs/common';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import { mkdir } from 'fs/promises';
import { join } from 'path';

export type DashProcessingResult = {
  outputDir: string;
  manifestPath: string;
  manifestFileName: string;
};

@Injectable()
export class AudioProcessingService {
  async convertToDash(
    inputPath: string,
    outputRoot: string,
    trackId: string,
  ): Promise<DashProcessingResult> {
    if (ffmpegPath) {
      ffmpeg.setFfmpegPath(ffmpegPath);
    }

    const outputDir = join(outputRoot, trackId);
    const manifestFileName = 'manifest.mpd';
    const manifestPath = join(outputDir, manifestFileName);

    await mkdir(outputDir, { recursive: true });

    await new Promise<void>((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions([
          '-map 0:a:0',
          '-c:a aac',
          '-b:a 128k',
          '-f dash',
          '-seg_duration 4',
          '-use_template 1',
          '-use_timeline 1',
          '-init_seg_name init-$RepresentationID$.m4s',
          '-media_seg_name chunk-$RepresentationID$-$Number%05d$.m4s',
        ])
        .output(manifestPath)
        .on('end', () => resolve())
        .on('error', (error) => reject(error))
        .run();
    });

    return {
      outputDir,
      manifestPath,
      manifestFileName,
    };
  }
}
