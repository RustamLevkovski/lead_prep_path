import { Module, forwardRef } from '@nestjs/common';
import { ProgressModule } from '../progress/progress.module';
import { DecksController } from './decks.controller';
import { DecksService } from './decks.service';

@Module({
  imports: [forwardRef(() => ProgressModule)],
  controllers: [DecksController],
  providers: [DecksService],
  exports: [DecksService],
})
export class DecksModule {}
