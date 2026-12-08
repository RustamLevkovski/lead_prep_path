import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DecksModule } from './decks/decks.module';
import { FirebaseModule } from './firebase/firebase.module';
import { ProgressModule } from './progress/progress.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [FirebaseModule, AuthModule, DecksModule, ProgressModule],
  controllers: [HealthController],
})
export class AppModule {}
