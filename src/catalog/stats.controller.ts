import { Controller, Get } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Offer, OfferDocument } from '../offers/schemas/offer.schema.js';
import { OfferStatus } from '../common/enums.js';
import { Product, ProductDocument } from './schemas/product.schema.js';
import { DeviceModel, DeviceModelDocument } from './schemas/device-model.schema.js';
import { MerchantsService } from '../merchants/merchants.service.js';
import { CategoriesService } from '../categories/categories.service.js';

@ApiTags('stats')
@Controller('stats')
export class StatsController {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Offer.name) private offerModel: Model<OfferDocument>,
    @InjectModel(DeviceModel.name)
    private deviceModelModel: Model<DeviceModelDocument>,
    private readonly merchantsService: MerchantsService,
    private readonly categoriesService: CategoriesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Public marketplace statistics' })
  async stats() {
    const [products, offers, deviceModels, categories, approvedMerchants] =
      await Promise.all([
        this.productModel.countDocuments({ isActive: true }).exec(),
        this.offerModel
          .countDocuments({ status: OfferStatus.Active })
          .exec(),
        this.deviceModelModel.countDocuments({ isActive: true }).exec(),
        this.categoriesService.findAll(),
        this.merchantsService.getApprovedMerchantIds(),
      ]);
    return {
      products,
      offers,
      deviceModels,
      categories: categories.length,
      merchants: approvedMerchants.length,
    };
  }
}
