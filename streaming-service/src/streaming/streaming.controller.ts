import { Controller, Get, Param, Res } from '@nestjs/common';

import { type Response } from 'express';

import { StreamingService } from './streaming.service';

@Controller('stream')
export class StreamingController {
  constructor(private readonly streamingService: StreamingService) {}

  @Get('dash/:trackId/manifest.mpd')
  async getManifest(@Param('trackId') trackId: string, @Res() res: Response) {
    return this.streamingService.streamManifest(trackId, res);
  }

  @Get('dash/:trackId/:segment')
  async getSegment(
    @Param('trackId') trackId: string,

    @Param('segment')
    segment: string,

    @Res() res: Response,
  ) {
    return this.streamingService.streamSegment(trackId, segment, res);
  }
}
