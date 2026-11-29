import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantsModule } from '../merchants/merchants.module.js';
import { OffersModule } from '../offers/offers.module.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { Product, ProductSchema } from './schemas/product.schema.js';
import { DeviceModel, DeviceModelSchema } from './schemas/device-model.schema.js';
import { Offer, OfferSchema } from '../offers/schemas/offer.schema.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { StatsController } from './stats.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
      { name: Offer.name, schema: OfferSchema },
    ]),
    MerchantsModule,
    OffersModule,
    CategoriesModule,
  ],
  controllers: [CatalogController, StatsController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
