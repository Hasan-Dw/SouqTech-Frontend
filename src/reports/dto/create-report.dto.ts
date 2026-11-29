import { IsEnum, IsString, MaxLength } from 'class-validator';
import { ReportType } from '../../common/enums.js';

export class CreateReportDto {
  @IsEnum(ReportType)
  type: ReportType;

  @IsString()
  @MaxLength(60)
  entityType: string;

  @IsString()
  @MaxLength(120)
  entityId: string;

  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsString()
  @MaxLength(2000)
  detail: string;
}
