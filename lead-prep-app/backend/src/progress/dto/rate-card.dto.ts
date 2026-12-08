import { IsInt, IsString, Max, Min } from 'class-validator';

export class RateCardDto {
  @IsString()
  cardId: string;

  @IsString()
  deckId: string;

  @IsInt()
  @Min(1)
  @Max(5)
  confidence: 1 | 2 | 3 | 4 | 5;
}
