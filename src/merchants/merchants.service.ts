import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage, Types } from 'mongoose';
import { MerchantStatus } from '../common/enums.js';
import { PaginatedResult } from '../common/dto/pagination.dto.js';
import { idOrSlugFilter } from '../common/utils.js';
import { Merchant, MerchantDocument } from './schemas/merchant.schema.js';
import { ApplyMerchantDto } from './dto/apply-merchant.dto.js';
import { UpdateMerchantDto } from './dto/update-merchant.dto.js';
import { MerchantType } from '../common/enums.js';

export const MERCHANT_PUBLIC_FIELDS = {
  name: 1,
  nameAr: 1,
  slug: 1,
  description: 1,
  city: 1,
  district: 1,
  address: 1,
  phone: 1,
  website: 1,
  type: 1,
  specialties: 1,
  services: 1,
  createdAt: 1,
  updatedAt: 1,
};

const BLOCKING_STATUSES = [MerchantStatus.Pending, MerchantStatus.Approved];

@Injectable()
export class MerchantsService {
  constructor(
    @InjectModel(Merchant.name) private merchantModel: Model<MerchantDocument>,
  ) {}

  async getApprovedMerchantIds(): Promise<Types.ObjectId[]> {
    const merchants = await this.merchantModel
      .find({ status: MerchantStatus.Approved })
      .select('_id')
      .lean()
      .exec();
    return merchants.map((merchant) => merchant._id);
  }

  async findByOwner(
    ownerId: string,
    status?: MerchantStatus,
  ): Promise<MerchantDocument | null> {
    if (!Types.ObjectId.isValid(ownerId)) {
      return null;
    }
    const filter: Record<string, unknown> = {
      owner: new Types.ObjectId(ownerId),
    };
    if (status) {
      filter.status = status;
    }
    return this.merchantModel
      .findOne(filter)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findIdsByOwner(ownerId: string): Promise<Types.ObjectId[]> {
    if (!Types.ObjectId.isValid(ownerId)) {
      return [];
    }
    const docs = await this.merchantModel
      .find({ owner: new Types.ObjectId(ownerId) })
      .select('_id')
      .lean()
      .exec();
    return docs.map((doc) => doc._id);
  }

  async findById(id: string | Types.ObjectId): Promise<MerchantDocument> {
    const merchant = await this.merchantModel.findById(id).exec();
    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }
    return merchant;
  }

  async apply(ownerId: string, dto: ApplyMerchantDto): Promise<MerchantDocument> {
    const blocking = await this.merchantModel.exists({
      owner: new Types.ObjectId(ownerId),
      status: { $in: BLOCKING_STATUSES },
    });
    if (blocking) {
      throw new ConflictException(
        'A merchant application already exists with status "pending" or "approved"',
      );
    }
    const slug = await this.uniqueSlug(dto.name);
    const {
      name,
      nameAr,
      description,
      city,
      district,
      address,
      phone,
      email,
      website,
      type,
      specialties,
      services,
    } = dto;
    return this.merchantModel.create({
      name,
      nameAr,
      description,
      city,
      district,
      address,
      phone,
      email,
      website,
      type,
      specialties,
      services,
      owner: new Types.ObjectId(ownerId),
      slug,
      status: MerchantStatus.Pending,
    });
  }

  async listMine(ownerId: string): Promise<Record<string, unknown>[]> {
    if (!Types.ObjectId.isValid(ownerId)) {
      return [];
    }
    const docs = await this.merchantModel
      .find({ owner: new Types.ObjectId(ownerId) })
      .select('-__v')
      .lean()
      .exec();
    return docs as unknown as Record<string, unknown>[];
  }

  async updateOwn(
    ownerId: string,
    merchantId: string,
    dto: UpdateMerchantDto,
  ): Promise<Record<string, unknown>> {
    const merchant = await this.findById(merchantId);
    if (merchant.owner.toString() !== ownerId) {
      throw new ForbiddenException('You can only manage your own merchant profile');
    }
    const allowed = [
      'name',
      'nameAr',
      'description',
      'city',
      'district',
      'address',
      'phone',
      'email',
      'website',
      'specialties',
      'services',
    ] as const;
    for (const key of allowed) {
      const value = dto[key];
      if (value !== undefined) {
        (merchant as unknown as Record<string, unknown>)[key] = value;
      }
    }
    await merchant.save();
    return merchant.toObject() as unknown as Record<string, unknown>;
  }

  async listForAdmin(query: {
    status?: MerchantStatus;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter = query.status ? { status: query.status } : {};
    const [data, total] = await Promise.all([
      this.merchantModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.merchantModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async setStatus(
    id: string,
    status: MerchantStatus,
    reason?: string,
  ): Promise<Record<string, unknown>> {
    const merchant = await this.merchantModel
      .findByIdAndUpdate(
        id,
        { status, statusReason: reason ?? null },
        { new: true },
      )
      .exec();
    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }
    return merchant.toObject() as unknown as Record<string, unknown>;
  }

  async findPublic(type?: MerchantType): Promise<Record<string, unknown>[]> {
    const match: Record<string, unknown> = { status: MerchantStatus.Approved };
    if (type) match.type = type;
    const pipeline: PipelineStage[] = [
      ...this.publicPipeline(match),
      { $sort: { name: 1 } },
    ];
    return this.merchantModel.aggregate(pipeline).exec();
  }

  async findPublicByIdOrSlug(idOrSlug: string): Promise<Record<string, unknown>> {
    const pipeline: PipelineStage[] = [
      ...this.publicPipeline({
        ...idOrSlugFilter(idOrSlug),
        status: MerchantStatus.Approved,
      }),
      { $limit: 1 },
    ];
    const [merchant] = await this.merchantModel.aggregate(pipeline).exec();
    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }
    return merchant;
  }

  private async uniqueSlug(name: string): Promise<string> {
    const base = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
    let slug = base || 'merchant';
    while (await this.merchantModel.exists({ slug })) {
      slug = `${base || 'merchant'}-${Math.random().toString(36).slice(2, 8)}`;
    }
    return slug;
  }

  private publicPipeline(match: Record<string, unknown>): PipelineStage[] {
    return [
      { $match: match },
      {
        $lookup: {
          from: 'offers',
          let: { merchantId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$merchant', '$$merchantId'] },
                status: 'active',
              },
            },
            { $count: 'count' },
          ],
          as: 'offerStats',
        },
      },
      {
        $addFields: {
          activeOfferCount: {
            $ifNull: [{ $arrayElemAt: ['$offerStats.count', 0] }, 0],
          },
        },
      },
      {
        $project: {
          ...MERCHANT_PUBLIC_FIELDS,
          activeOfferCount: 1,
        },
      },
    ];
  }
}
