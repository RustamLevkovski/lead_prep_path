import { Body, Controller, Get, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import * as fs from 'node:fs';
import { Request, Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { FirebaseIdToken } from '../auth/firebase-id-token.decorator';
import { AuthenticatedUser } from '../auth/firebase-token.service';
import { WhitelistGuard } from '../auth/whitelist.guard';
import { SavePodcastProgressDto } from './dto/save-podcast-progress.dto';
import { PodcastsService } from './podcasts.service';

@Controller('podcasts')
export class PodcastsController {
  constructor(private readonly podcastsService: PodcastsService) {}

  @Get()
  @UseGuards(FirebaseAuthGuard, WhitelistGuard)
  getCatalog(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
  ) {
    return this.podcastsService.getCatalogForUser(user.uid, idToken);
  }

  @Post(':id/progress')
  @UseGuards(FirebaseAuthGuard, WhitelistGuard)
  saveProgress(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
    @Param('id') id: string,
    @Body() dto: SavePodcastProgressDto,
  ) {
    return this.podcastsService.saveProgress(user.uid, id, dto, idToken);
  }

  /**
   * Streams MP3 audio with HTTP Range (206 Partial Content) support for desktop & iOS Safari scrubbing.
   * Uses local disk when available; redirects cleanly to the GitHub Release MP3 asset in cloud deployments.
   */
  @Get(':id/stream')
  streamEpisode(@Param('id') id: string, @Req() req: Request, @Res() res: Response) {
    const episode = this.podcastsService.getEpisodeOrThrow(id);
    const localPath = this.podcastsService.resolveLocalAudioPath(episode);

    if (!localPath) {
      return res.redirect(302, this.podcastsService.getRemoteAudioUrl(episode));
    }

    const stat = fs.statSync(localPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Content-Length', chunkSize);
      return fs.createReadStream(localPath, { start, end }).pipe(res);
    }

    res.status(200);
    res.setHeader('Content-Length', fileSize);
    return fs.createReadStream(localPath).pipe(res);
  }
}
