import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { MerchantStatus, MerchantType } from '../../common/enums.js';

export type MerchantDocument = HydratedDocument<Merchant>;

@Schema({ timestamps: true, collection: 'merchants' })
export class Merchant {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  owner: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  nameAr?: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop({ trim: true })
  city?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ lowercase: true, trim: true })
  email?: string;

  @Prop({ trim: true })
  website?: string;

  @Prop({
    type: String,
    enum: Object.values(MerchantType),
    default: MerchantType.Store,
  })
  type: MerchantType;

  @Prop({
    type: String,
    enum: Object.values(MerchantStatus),
    default: MerchantStatus.Pending,
    index: true,
  })
  status: MerchantStatus;

  @Prop({ trim: true })
  statusReason?: string;

  @Prop({ type: [String], default: [] })
  specialties: string[];

  @Prop({ trim: true })
  district?: string;

  @Prop({ trim: true })
  address?: string;

  @Prop({
    type: [
      {
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        price: { type: Number, min: 0 },
        currency: { type: String, uppercase: true, trim: true, default: 'USD' },
        unit: { type: String, trim: true },
        turnaround: { type: String, trim: true },
        isActive: { type: Boolean, default: true },
      },
    ],
    default: [],
  })
  services: {
    _id?: Types.ObjectId;
    name: string;
    description?: string;
    price?: number;
    currency?: string;
    unit?: string;
    turnaround?: string;
    isActive?: boolean;
  }[];
}

export const MerchantSchema = SchemaFactory.createForClass(Merchant);
