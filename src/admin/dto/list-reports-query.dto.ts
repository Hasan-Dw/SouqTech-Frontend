import { IsEnum, IsOptional } from 'class-validator';
import { ReportStatus } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ListReportsQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;
}

export class UpdateReportStatusDto {
  @IsEnum(ReportStatus)
  status: ReportStatus;
}
