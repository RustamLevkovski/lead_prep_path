import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { FirebaseIdToken } from '../auth/firebase-id-token.decorator';
import { AuthenticatedUser } from '../auth/firebase-token.service';
import { WhitelistGuard } from '../auth/whitelist.guard';
import { StartQuizDto, SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizService } from './quiz.service';

@Controller('quiz')
@UseGuards(FirebaseAuthGuard, WhitelistGuard)
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get('meta')
  getMeta(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
  ) {
    return this.quizService.getMeta(user.uid, idToken);
  }

  @Post('start')
  start(@Body() dto: StartQuizDto) {
    return this.quizService.startAssessment(dto);
  }

  @Post('submit')
  submit(
    @CurrentUser() user: AuthenticatedUser,
    @FirebaseIdToken() idToken: string | undefined,
    @Body() dto: SubmitQuizDto,
  ) {
    return this.quizService.submitAssessment(user.uid, dto, idToken);
  }
}
