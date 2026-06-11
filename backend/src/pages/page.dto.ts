import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreatePageDto {
  @IsString()
  @MaxLength(100)
  name: string;
}

export class UpdatePageDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  schema?: Record<string, any>;
}
