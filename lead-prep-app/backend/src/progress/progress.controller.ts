import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { AuthenticatedUser } from '../auth/firebase-token.service';
import { WhitelistGuard } from '../auth/whitelist.guard';
import { DecksService } from '../decks/decks.service';
import { RateCardDto } from './dto/rate-card.dto';
import { ProgressService } from './progress.service';

@Controller('progress')
@UseGuards(FirebaseAuthGuard, WhitelistGuard)
export class ProgressController {
  constructor(
    private readonly progressService: ProgressService,
    private readonly decksService: DecksService,
  ) {}

  @Post('rate')
  rateCard(@CurrentUser() user: AuthenticatedUser, @Body() dto: RateCardDto) {
    const result = this.progressService.rateCard(user.uid, dto.cardId, dto.deckId, dto.confidence);
    const summary = this.decksService.getSummaryForUser(user.uid);
    return {
      ...result,
      summary,
    };
  }

  @Get('summary')
  getSummary(@CurrentUser() user: AuthenticatedUser) {
    return this.decksService.getSummaryForUser(user.uid);
  }

  @Delete('deck/:deckId')
  resetDeck(@CurrentUser() user: AuthenticatedUser, @Param('deckId') deckId: string) {
    return this.progressService.resetDeckProgress(user.uid, deckId);
  }
}
