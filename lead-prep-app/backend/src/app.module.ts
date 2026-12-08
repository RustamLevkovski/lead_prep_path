import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DecksModule } from './decks/decks.module';
import { FirebaseModule } from './firebase/firebase.module';
import { PodcastsModule } from './podcasts/podcasts.module';
import { ProgressModule } from './progress/progress.module';
import { QuizModule } from './quiz/quiz.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [FirebaseModule, AuthModule, DecksModule, ProgressModule, QuizModule, PodcastsModule],
  controllers: [HealthController],
})
export class AppModule {}
