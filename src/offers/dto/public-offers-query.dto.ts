import { IsEnum, IsOptional, IsString } from 'class-validator';
import {
  AvailabilityStatus,
  OfferCondition,
  OfferSort,
} from '../../common/enums.js';

export class PublicOffersQueryDto {
  @IsOptional()
  @IsString()
  product?: string;

  @IsOptional()
  @IsString()
  merchant?: string;

  @IsOptional()
  @IsEnum(OfferCondition)
  condition?: OfferCondition;

  @IsOptional()
  @IsEnum(AvailabilityStatus)
  availability?: AvailabilityStatus;

  @IsOptional()
  @IsEnum(OfferSort)
  sort?: OfferSort;
}
