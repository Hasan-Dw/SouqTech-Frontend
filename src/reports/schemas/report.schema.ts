import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ReportStatus, ReportType } from '../../common/enums.js';

export type ReportDocument = HydratedDocument<Report>;

@Schema({ timestamps: true, collection: 'reports' })
export class Report {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  reporter: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ReportType),
    required: true,
  })
  type: ReportType;

  @Prop({ required: true, trim: true })
  entityType: string;

  @Prop({ required: true, trim: true })
  entityId: string;

  @Prop({ trim: true })
  subject?: string;

  @Prop({ required: true, trim: true })
  detail: string;

  @Prop({
    type: String,
    enum: Object.values(ReportStatus),
    default: ReportStatus.Open,
    index: true,
  })
  status: ReportStatus;
}

export const ReportSchema = SchemaFactory.createForClass(Report);
