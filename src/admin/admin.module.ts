import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantsModule } from '../merchants/merchants.module.js';
import { UsersModule } from '../users/users.module.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { Compatibility, CompatibilitySchema } from '../compatibility/schemas/compatibility.schema.js';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { DeviceModel, DeviceModelSchema } from '../catalog/schemas/device-model.schema.js';
import { Offer, OfferSchema } from '../offers/schemas/offer.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Category, CategorySchema } from '../categories/schemas/category.schema.js';
import { Report, ReportSchema } from '../reports/schemas/report.schema.js';
import { AuditLog, AuditLogSchema } from './schemas/audit-log.schema.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Compatibility.name, schema: CompatibilitySchema },
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
      { name: Offer.name, schema: OfferSchema },
      { name: User.name, schema: UserSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Report.name, schema: ReportSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
    MerchantsModule,
    UsersModule,
    CategoriesModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
