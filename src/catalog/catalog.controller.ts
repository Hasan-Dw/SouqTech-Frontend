import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service.js';
import { CatalogQueryDto } from './dto/catalog-query.dto.js';
import { DeviceModelQueryDto } from './dto/device-model-query.dto.js';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'List canonical products with filters and pagination' })
  findAll(@Query() query: CatalogQueryDto) {
    return this.catalogService.listProducts(query);
  }

  @Get('device-models')
  @ApiOperation({ summary: 'Search device models' })
  findDeviceModels(@Query() query: DeviceModelQueryDto) {
    return this.catalogService.findDeviceModels(query);
  }

  @Get('device-models/:id')
  @ApiOperation({ summary: 'Get a device model by id' })
  findDeviceModel(@Param('id') id: string) {
    return this.catalogService.findDeviceModel(id);
  }

  @Get(':idOrSlug')
  @ApiOperation({
    summary: 'Get product detail by id or slug, including active offers',
  })
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.catalogService.findProduct(idOrSlug);
  }
}
