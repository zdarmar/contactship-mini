import { IsString, MaxLength } from 'class-validator';

export class AIResponseDto {
  @IsString()
  @MaxLength(150)
  summary: string;

  @IsString()
  @MaxLength(100)
  next_action: string;
}
