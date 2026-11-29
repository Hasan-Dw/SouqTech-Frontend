import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ProductType } from '../../common/enums.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ListAdminProductsQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsEnum(ProductType)
  type?: ProductType;

  @IsOptional()
  @IsString()
  isActive?: string;
}
