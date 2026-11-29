import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { MerchantType } from '../../common/enums.js';
import { UpdateMerchantDto } from './update-merchant.dto.js';

export class ApplyMerchantDto extends UpdateMerchantDto {
  @IsString()
  @MaxLength(200)
  declare name: string;

  @IsOptional()
  @IsEnum(MerchantType)
  type?: MerchantType;
}
