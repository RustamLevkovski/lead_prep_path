import { IsBoolean, IsNumber, IsOptional, Min } from 'class-validator';

export class SavePodcastProgressDto {
  @IsNumber()
  @Min(0)
  positionSeconds: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  durationSeconds?: number;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
