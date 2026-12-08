import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { FirebaseIdToken } from '../auth/firebase-id-token.decorator';
import { AuthenticatedUser } from '../auth/firebase-token.service';
import { WhitelistGuard } from '../auth/whitelist.guard';
import { DecksService } from './decks.service';
import { CreateCardDto } from './dto/create-card.dto';

@Controller()
@UseGuards(FirebaseAuthGuard, WhitelistGuard)
export class DecksController {
  constructor(private readonly decksService: DecksService) {}

  @Get('decks')
  getDecks(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
  ) {
    return this.decksService.getOverviewForUser(user.uid, idToken, {
      email: user.email,
      name: user.name,
    });
  }

  @Post('decks/seed')
  seedFirestore(@FirebaseIdToken() idToken: string | undefined) {
    return this.decksService.seedFirestore(idToken);
  }

  @Get('decks/:deckId/study')
  getStudySession(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
    @Param('deckId') deckId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Math.max(5, Math.min(50, Number(limit) || 10)) : 10;
    return this.decksService.getStudySession(user.uid, deckId, parsedLimit, idToken);
  }

  @Get('cards')
  listCards(
    @FirebaseIdToken() idToken: string | undefined,
    @Query('q') search?: string,
    @Query('deckId') deckId?: string,
  ) {
    return this.decksService.listCards(search, deckId, idToken);
  }

  @Post('cards')
  createCard(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
    @Body() dto: CreateCardDto,
  ) {
    return this.decksService.createCard(dto, user.email, idToken);
  }

  @Delete('cards/:cardId')
  deleteCard(
    @FirebaseIdToken() idToken: string | undefined,
    @Param('cardId') cardId: string,
  ) {
    return this.decksService.deleteCard(decodeURIComponent(cardId), idToken);
  }

  @Get('glossary')
  getGlossary(@Query('q') search?: string, @Query('deckId') deckId?: string) {
    return this.decksService.getGlossary(search, deckId);
  }

  @Get('reader')
  getReaderLibrary() {
    return this.decksService.getReaderLibrary();
  }
}
