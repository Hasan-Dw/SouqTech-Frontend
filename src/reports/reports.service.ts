import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Report, ReportDocument } from './schemas/report.schema.js';
import { AuthUser } from '../common/decorators/current-user.decorator.js';
import { CreateReportDto } from './dto/create-report.dto.js';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report.name) private reportModel: Model<ReportDocument>,
  ) {}

  async create(user: AuthUser | undefined, dto: CreateReportDto) {
    const doc = await this.reportModel.create({
      reporter: user?.userId ? new Types.ObjectId(user.userId) : undefined,
      type: dto.type,
      entityType: dto.entityType,
      entityId: dto.entityId,
      subject: dto.subject,
      detail: dto.detail,
    });
    return { id: doc._id.toString(), status: doc.status };
  }
}
