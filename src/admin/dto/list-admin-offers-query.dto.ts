import { IsEnum, IsOptional, IsString } from 'class-validator';
import { OfferStatus } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ListAdminOffersQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(OfferStatus)
  status?: OfferStatus;

  @IsOptional()
  @IsString()
  merchantId?: string;
}

export class UpdateAdminOfferDto {
  @IsEnum(OfferStatus)
  status: OfferStatus;
}
