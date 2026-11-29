import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ProductType } from '../../common/enums.js';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true, collection: 'categories' })
export class Category {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  nameAr?: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: Types.ObjectId, ref: 'Category', index: true })
  parent?: Types.ObjectId;

  @Prop({
    type: [String],
    enum: Object.values(ProductType),
    default: [ProductType.Device, ProductType.SparePart],
  })
  productTypes: ProductType[];

  @Prop({ trim: true, lowercase: true })
  comparisonGroup?: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
