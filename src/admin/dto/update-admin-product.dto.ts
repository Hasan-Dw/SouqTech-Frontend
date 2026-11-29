import { PartialType, OmitType } from '@nestjs/mapped-types';
import { UpdateProductDto } from '../../catalog/dto/update-product.dto.js';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateAdminProductDto extends PartialType(
  OmitType(UpdateProductDto, [] as const),
) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
