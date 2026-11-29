import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { ProductType } from '../../common/enums.js';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true, collection: 'products' })
export class Product {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  nameAr?: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ required: true, trim: true, index: true })
  brand: string;

  @Prop({ trim: true })
  brandAr?: string;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  category: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ProductType),
    required: true,
    index: true,
  })
  type: ProductType;

  @Prop({ trim: true, index: true })
  modelNumber?: string;

  @Prop({ trim: true, index: true })
  partNumber?: string;

  @Prop({ type: Types.ObjectId, ref: 'DeviceModel', index: true })
  deviceModel?: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  aliases: string[];

  @Prop({ trim: true, lowercase: true })
  comparisonGroup?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  specifications?: Record<string, string | number | boolean>;

  @Prop({ default: true })
  isActive: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index(
  {
    name: 'text',
    nameAr: 'text',
    brand: 'text',
    brandAr: 'text',
    modelNumber: 'text',
    partNumber: 'text',
    aliases: 'text',
  },
  { name: 'product_search_text' },
);

ProductSchema.index({ category: 1, type: 1, isActive: 1 });
