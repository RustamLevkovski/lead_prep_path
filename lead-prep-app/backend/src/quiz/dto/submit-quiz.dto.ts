import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class StartQuizDto {
  @IsIn(['short', 'full'])
  mode: 'short' | 'full';

  @IsOptional()
  @IsString()
  deckId?: string;
}

export class QuizAnswerItemDto {
  @IsString()
  questionId: string;

  @IsInt()
  @Min(-1)
  @Max(3)
  selectedIndex: number;
}

export class CheckQuizAnswerDto {
  @IsString()
  questionId: string;

  @IsInt()
  @Min(0)
  @Max(3)
  selectedIndex: number;
}

export class SubmitQuizDto {
  @IsIn(['short', 'full'])
  mode: 'short' | 'full';

  @IsOptional()
  @IsString()
  deckId?: string;

  @IsInt()
  @Min(0)
  @Max(7200)
  durationSeconds: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizAnswerItemDto)
  answers: QuizAnswerItemDto[];
}
