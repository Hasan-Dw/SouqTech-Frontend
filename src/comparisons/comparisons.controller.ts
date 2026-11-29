import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsArray, IsMongoId } from 'class-validator';
import { ComparisonsService } from './comparisons.service.js';

class ValidateComparisonDto {
  @IsArray()
  @IsMongoId({ each: true })
  productIds: string[];
}

@ApiTags('comparisons')
@Controller('comparisons')
export class ComparisonsController {
  constructor(private readonly comparisonsService: ComparisonsService) {}

  @Post('validate')
  @ApiOperation({
    summary:
      'Validate that products share a comparison group (rejects cross-category sets)',
  })
  validate(@Body() dto: ValidateComparisonDto) {
    return this.comparisonsService.validate(dto.productIds);
  }
}
