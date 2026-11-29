import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage, Types } from 'mongoose';
import {
  AvailabilityStatus,
  OfferCondition,
  OfferStatus,
  ProductSort,
  ProductType,
} from '../common/enums.js';
import { PaginatedResult } from '../common/dto/pagination.dto.js';
import { escapeRegExp, idOrSlugFilter } from '../common/utils.js';
import { MerchantsService } from '../merchants/merchants.service.js';
import { OffersService } from '../offers/offers.service.js';
import { DeviceModel, DeviceModelDocument } from './schemas/device-model.schema.js';
import { Product, ProductDocument } from './schemas/product.schema.js';
import { CatalogQueryDto } from './dto/catalog-query.dto.js';
import { DeviceModelQueryDto } from './dto/device-model-query.dto.js';
import { SearchQueryDto } from '../search/dto/search-query.dto.js';

export interface ProductBrowseParams {
  q?: string;
  categoryId?: string;
  brand?: string;
  type?: ProductType;
  condition?: OfferCondition;
  availability?: AvailabilityStatus;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

const PRODUCT_OFFER_FIELDS = {
  price: 1,
  currency: 1,
  condition: 1,
  availability: 1,
  status: 1,
  quantity: 1,
  description: 1,
  contactPhone: 1,
  url: 1,
  createdAt: 1,
  updatedAt: 1,
  merchant: 1,
};

const MERCHANT_PUBLIC_PROJECTION = {
  name: 1,
  nameAr: 1,
  slug: 1,
  description: 1,
  city: 1,
  phone: 1,
  website: 1,
  type: 1,
  createdAt: 1,
  updatedAt: 1,
};

@Injectable()
export class CatalogService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(DeviceModel.name)
    private deviceModelModel: Model<DeviceModelDocument>,
    private readonly merchantsService: MerchantsService,
    private readonly offersService: OffersService,
  ) {}

  listProducts(
    query: CatalogQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    return this.queryProducts(query);
  }

  searchProducts(
    query: SearchQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    return this.queryProducts(query);
  }

  async findProduct(idOrSlug: string): Promise<Record<string, unknown>> {
    const product = await this.productModel
      .findOne(idOrSlugFilter(idOrSlug))
      .populate({
        path: 'category',
        select: 'name nameAr slug parent productTypes comparisonGroup',
      })
      .populate({
        path: 'deviceModel',
        select:
          'brand brandAr family model modelAr modelNumber aliases specifications',
      })
      .lean()
      .exec();

    if (!product || !product.isActive) {
      throw new NotFoundException('Product not found');
    }

    const offers = await this.offersService.findActiveForProduct(product._id);
    const prices = offers.map((offer) => offer.price as number);
    const latestUpdate = offers.reduce<string | null>((latest, offer) => {
      const updatedAt = offer.updatedAt as string | undefined;
      return updatedAt && (!latest || updatedAt > latest) ? updatedAt : latest;
    }, null);

    return Object.assign({}, product, {
      offers,
      offerCount: offers.length,
      minPrice: prices.length > 0 ? Math.min(...prices) : null,
      latestOfferAt: latestUpdate,
    }) as unknown as Record<string, unknown>;
  }

  async findDeviceModels(
    query: DeviceModelQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const clauses: Record<string, unknown>[] = [{ isActive: true }];
    if (query.q) {
      clauses.push({ $or: this.textSearchClauses(query.q) });
    }
    if (query.brand) {
      const brandRegex = this.caseInsensitiveRegex(query.brand);
      clauses.push({
        $or: [{ brand: brandRegex }, { brandAr: brandRegex }],
      });
    }
    const filter = clauses.length === 1 ? clauses[0] : { $and: clauses };

    const [data, total] = await Promise.all([
      this.deviceModelModel
        .find(filter)
        .sort({ brand: 1, model: 1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.deviceModelModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findDeviceModel(id: string): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Device model not found');
    }
    const model = await this.deviceModelModel
      .findOne({ _id: new Types.ObjectId(id), isActive: true })
      .populate({ path: 'category', select: 'name nameAr slug comparisonGroup' })
      .lean()
      .exec();
    if (!model) {
      throw new NotFoundException('Device model not found');
    }
    return model as unknown as Record<string, unknown>;
  }

  private async queryProducts(
    query: ProductBrowseParams,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    if (query.categoryId && !Types.ObjectId.isValid(query.categoryId)) {
      return { data: [], total: 0, page, limit, totalPages: 0 };
    }

    const approvedMerchantIds =
      await this.merchantsService.getApprovedMerchantIds();

    const clauses: Record<string, unknown>[] = [{ isActive: true }];
    if (query.categoryId) {
      clauses.push({ category: new Types.ObjectId(query.categoryId) });
    }
    if (query.type) {
      clauses.push({ type: query.type });
    }
    if (query.brand) {
      const brandRegex = this.caseInsensitiveRegex(query.brand);
      clauses.push({ $or: [{ brand: brandRegex }, { brandAr: brandRegex }] });
    }
    if (query.q) {
      clauses.push({ $or: this.textSearchClauses(query.q) });
    }
    const productMatch =
      clauses.length === 1 ? clauses[0] : { $and: clauses };

    const offerMatch: Record<string, unknown> = {
      status: OfferStatus.Active,
      merchant: { $in: approvedMerchantIds },
    };
    if (query.condition) offerMatch.condition = query.condition;
    if (query.availability) offerMatch.availability = query.availability;
    const hasOfferFilters = Boolean(query.condition || query.availability);

    const pipeline: PipelineStage[] = [
      { $match: productMatch },
      {
        $lookup: {
          from: 'offers',
          let: { productId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$product', '$$productId'] },
                ...offerMatch,
              },
            },
            { $sort: { price: 1, updatedAt: -1 } },
            { $project: PRODUCT_OFFER_FIELDS },
          ],
          as: 'offers',
        },
      },
      {
        $lookup: {
          from: 'merchants',
          let: { merchantIds: '$offers.merchant' },
          pipeline: [
            {
              $match: {
                $expr: { $in: ['$_id', '$$merchantIds'] },
              },
            },
            { $project: MERCHANT_PUBLIC_PROJECTION },
          ],
          as: 'offerMerchants',
        },
      },
      {
        $addFields: {
          offers: {
            $map: {
              input: '$offers',
              as: 'offer',
              in: {
                $mergeObjects: [
                  '$$offer',
                  {
                    merchant: {
                      $first: {
                        $filter: {
                          input: '$offerMerchants',
                          as: 'merchant',
                          cond: { $eq: ['$$merchant._id', '$$offer.merchant'] },
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      { $unset: 'offerMerchants' },
      ...(hasOfferFilters
        ? [{ $match: { 'offers.0': { $exists: true } } } as PipelineStage]
        : []),
      {
        $addFields: {
          offerCount: { $size: '$offers' },
          minPrice: {
            $cond: [
              { $gt: [{ $size: '$offers' }, 0] },
              { $min: '$offers.price' },
              null,
            ],
          },
          latestOfferAt: {
            $cond: [
              { $gt: [{ $size: '$offers' }, 0] },
              { $max: '$offers.updatedAt' },
              null,
            ],
          },
          ...(query.q
            ? { relevanceScore: this.relevanceScoreExpr(query.q) }
            : {}),
          priceSortAsc: {
            $cond: [
              { $gt: [{ $size: '$offers' }, 0] },
              { $min: '$offers.price' },
              Number.MAX_SAFE_INTEGER,
            ],
          },
          priceSortDesc: {
            $cond: [
              { $gt: [{ $size: '$offers' }, 0] },
              { $min: '$offers.price' },
              -1,
            ],
          },
          newestSortAt: {
            $ifNull: [
              {
                $cond: [
                  { $gt: [{ $size: '$offers' }, 0] },
                  { $max: '$offers.updatedAt' },
                  null,
                ],
              },
              '$createdAt',
            ],
          },
        },
      },
      {
        $facet: {
          data: [
            { $sort: this.buildSortSpec(query) },
            { $skip: skip },
            { $limit: limit },
            {
              $lookup: {
                from: 'categories',
                let: { categoryId: '$category' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$_id', '$$categoryId'] },
                    },
                  },
                  {
                    $project: {
                      name: 1,
                      nameAr: 1,
                      slug: 1,
                      parent: 1,
                      productTypes: 1,
                      comparisonGroup: 1,
                    },
                  },
                ],
                as: 'categoryDocs',
              },
            },
            {
              $lookup: {
                from: 'device_models',
                let: { deviceModelId: '$deviceModel' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$_id', '$$deviceModelId'] },
                    },
                  },
                  {
                    $project: {
                      brand: 1,
                      brandAr: 1,
                      family: 1,
                      model: 1,
                      modelAr: 1,
                      modelNumber: 1,
                      aliases: 1,
                      specifications: 1,
                    },
                  },
                ],
                as: 'deviceModelDocs',
              },
            },
            {
              $addFields: {
                category: {
                  $cond: [
                    { $gt: [{ $size: '$categoryDocs' }, 0] },
                    { $arrayElemAt: ['$categoryDocs', 0] },
                    null,
                  ],
                },
                deviceModel: {
                  $cond: [
                    { $gt: [{ $size: '$deviceModelDocs' }, 0] },
                    { $arrayElemAt: ['$deviceModelDocs', 0] },
                    null,
                  ],
                },
              },
            },
            {
              $project: {
                name: 1,
                nameAr: 1,
                slug: 1,
                brand: 1,
                brandAr: 1,
                type: 1,
                modelNumber: 1,
                partNumber: 1,
                category: 1,
                deviceModel: 1,
                aliases: 1,
                specifications: 1,
                isActive: 1,
                createdAt: 1,
                updatedAt: 1,
                offers: 1,
                offerCount: 1,
                minPrice: 1,
                latestOfferAt: 1,
              },
            },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ];

    const [result] = await this.productModel.aggregate(pipeline).exec();
    const data = (result?.data ?? []) as Record<string, unknown>[];
    const total = (result?.total?.[0]?.count ?? 0) as number;

    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  private textSearchClauses(q: string): Record<string, unknown>[] {
    const regex = this.caseInsensitiveRegex(q);
    return [
      { name: regex },
      { nameAr: regex },
      { slug: regex },
      { brand: regex },
      { brandAr: regex },
      { modelNumber: regex },
      { partNumber: regex },
      { aliases: regex },
    ];
  }

  private caseInsensitiveRegex(value: string): RegExp {
    return new RegExp(escapeRegExp(value.trim()), 'i');
  }

  private buildSortSpec(
    query: ProductBrowseParams,
  ): Record<string, 1 | -1> {
    const sort = query.sort ?? ProductSort.Relevance;
    if (query.q) {
      switch (sort) {
        case ProductSort.PriceAsc:
          return { priceSortAsc: 1, name: 1 };
        case ProductSort.PriceDesc:
          return { priceSortDesc: -1, name: 1 };
        case ProductSort.Newest:
          return { newestSortAt: -1, name: 1 };
        default:
          return { relevanceScore: -1, name: 1 };
      }
    }
    switch (sort) {
      case ProductSort.PriceAsc:
        return { priceSortAsc: 1, name: 1 };
      case ProductSort.PriceDesc:
        return { priceSortDesc: -1, name: 1 };
      case ProductSort.Newest:
        return { newestSortAt: -1, name: 1 };
      default:
        return { createdAt: -1, name: 1 };
    }
  }

  private relevanceScoreExpr(q: string): Record<string, unknown> {
    const regex = escapeRegExp(q.trim());
    const contains = (field: string) => ({
      $regexMatch: {
        input: { $ifNull: [`$${field}`, ''] },
        regex,
        options: 'i',
      },
    });
    const exact = (field: string) => ({
      $regexMatch: {
        input: { $ifNull: [`$${field}`, ''] },
        regex: `^${regex}$`,
        options: 'i',
      },
    });
    const aliasMatch = {
      $anyElementTrue: {
        $map: {
          input: { $ifNull: ['$aliases', []] },
          as: 'alias',
          in: {
            $regexMatch: { input: '$$alias', regex, options: 'i' },
          },
        },
      },
    };
    const score = (test: unknown, points: number) => ({
      $cond: [test, points, 0],
    });

    return {
      $add: [
        score({ $or: [exact('name'), exact('nameAr')] }, 60),
        score({ $or: [contains('name'), contains('nameAr')] }, 40),
        score({ $or: [exact('modelNumber'), exact('partNumber')] }, 50),
        score(
          { $or: [contains('modelNumber'), contains('partNumber')] },
          30,
        ),
        score(aliasMatch, 20),
        score({ $or: [contains('brand'), contains('brandAr')] }, 10),
        score(contains('slug'), 5),
      ],
    };
  }
}
