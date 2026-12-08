import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { AuthenticatedUser } from '../auth/firebase-token.service';
import { WhitelistGuard } from '../auth/whitelist.guard';
import { DecksService } from './decks.service';

@Controller()
@UseGuards(FirebaseAuthGuard, WhitelistGuard)
export class DecksController {
  constructor(private readonly decksService: DecksService) {}

  @Get('decks')
  getDecks(@CurrentUser() user: AuthenticatedUser) {
    return this.decksService.getOverviewForUser(user.uid);
  }

  @Get('decks/:deckId/study')
  getStudySession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('deckId') deckId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Math.max(5, Math.min(50, Number(limit) || 10)) : 10;
    return this.decksService.getStudySession(user.uid, deckId, parsedLimit);
  }

  @Get('glossary')
  getGlossary(@Query('q') search?: string, @Query('deckId') deckId?: string) {
    return this.decksService.getGlossary(search, deckId);
  }
}
