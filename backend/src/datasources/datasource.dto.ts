import { IsString, IsIn, MaxLength } from 'class-validator';

export class CreateDataSourceDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsIn(['rest_api', 'database'])
  type: 'rest_api' | 'database';

  config: Record<string, any>;
}

export class UpdateDataSourceDto {
  @IsString()
  @MaxLength(100)
  name?: string;

  config?: Record<string, any>;
}
