import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { FirebaseIdToken } from '../auth/firebase-id-token.decorator';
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
  async rateCard(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
    @Body() dto: RateCardDto,
  ) {
    const result = await this.progressService.rateCard(
      user.uid,
      dto.cardId,
      dto.deckId,
      dto.confidence,
      idToken,
      { email: user.email, name: user.name },
    );
    const summary = await this.decksService.getSummaryForUser(user.uid, idToken);
    return {
      ...result,
      summary,
    };
  }

  @Get('summary')
  getSummary(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
  ) {
    return this.decksService.getSummaryForUser(user.uid, idToken);
  }

  @Delete('deck/:deckId')
  resetDeck(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
    @Param('deckId') deckId: string,
  ) {
    return this.progressService.resetDeckProgress(user.uid, deckId, idToken);
  }
}
