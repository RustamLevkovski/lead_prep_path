import { Global, Module, forwardRef } from '@nestjs/common';
import { DecksModule } from '../decks/decks.module';
import { ProgressController } from './progress.controller';
import { ProgressService } from './progress.service';

@Global()
@Module({
  imports: [forwardRef(() => DecksModule)],
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}
