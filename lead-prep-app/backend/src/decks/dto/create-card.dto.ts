import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCardDto {
  @IsString()
  deckId: string;

  @IsString()
  @MinLength(3)
  question: string;

  @IsString()
  @MinLength(3)
  whatIsIt: string;

  @IsString()
  @MinLength(3)
  whyWeUseIt: string;

  @IsOptional()
  @IsString()
  practiceMarkdown?: string;

  @IsString()
  @MinLength(3)
  interviewAnswer: string;
}
