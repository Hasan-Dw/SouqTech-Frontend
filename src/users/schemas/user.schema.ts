import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { UserRole, UserStatus } from '../../common/enums.js';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.Customer,
  })
  role: UserRole;

  @Prop({
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.Active,
  })
  status: UserStatus;

  @Prop({ trim: true })
  fullName?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ trim: true })
  city?: string;

  @Prop({ trim: true })
  address?: string;

  @Prop({ type: [Types.ObjectId], ref: 'Product', default: [] })
  favorites: Types.ObjectId[];

  @Prop({
    type: [
      {
        name: { type: String, trim: true },
        productIds: { type: [Types.ObjectId], ref: 'Product' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    default: [],
  })
  savedComparisons: {
    _id?: Types.ObjectId;
    name?: string;
    productIds: Types.ObjectId[];
    createdAt?: Date;
  }[];
}

export const UserSchema = SchemaFactory.createForClass(User);
