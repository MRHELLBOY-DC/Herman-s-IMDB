import { IsNotEmpty, IsNumber, IsString, IsUrl, Min, Max, IsOptional } from 'class-validator';

export class CreateMovieDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @IsUrl()
  @IsOptional()
  imageUrl?: string;
}
