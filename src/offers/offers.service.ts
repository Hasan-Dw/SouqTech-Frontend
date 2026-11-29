import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MerchantStatus, OfferSort, OfferStatus } from '../common/enums.js';
import { idOrSlugFilter } from '../common/utils.js';
import { MerchantsService } from '../merchants/merchants.service.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import { Offer, OfferDocument } from './schemas/offer.schema.js';
import { PublicOffersQueryDto } from './dto/public-offers-query.dto.js';
import { MerchantOfferDto } from './dto/merchant-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { AuthUser } from '../common/decorators/current-user.decorator.js';

const MERCHANT_PUBLIC_FIELDS =
  'name nameAr slug description city phone website type createdAt updatedAt';

@Injectable()
export class OffersService {
  constructor(
    @InjectModel(Offer.name) private offerModel: Model<OfferDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private readonly merchantsService: MerchantsService,
  ) {}

  async findActiveForProduct(
    productRef: string | Types.ObjectId,
    query: Pick<
      PublicOffersQueryDto,
      'condition' | 'availability' | 'sort'
    > = {},
  ): Promise<Record<string, unknown>[]> {
    const productFilter =
      typeof productRef === 'string'
        ? idOrSlugFilter(productRef)
        : { _id: productRef };
    const product = await this.productModel
      .findOne(productFilter)
      .select('_id isActive')
      .lean()
      .exec();
    if (!product || !product.isActive) {
      throw new NotFoundException('Product not found');
    }

    const approvedMerchantIds =
      await this.merchantsService.getApprovedMerchantIds();

    const filter: Record<string, unknown> = {
      product: product._id,
      status: OfferStatus.Active,
      merchant: { $in: approvedMerchantIds },
    };
    if (query.condition) filter.condition = query.condition;
    if (query.availability) filter.availability = query.availability;

    const sort = this.sortSpec(query.sort);

    const offers = await this.offerModel
      .find(filter)
      .sort(sort)
      .populate({ path: 'merchant', select: MERCHANT_PUBLIC_FIELDS })
      .lean()
      .exec();

    return offers.map((offer) => {
      const { _id, __v, ...rest } = offer as unknown as Record<
        string,
        unknown
      > & { _id: unknown; __v?: number };
      return { id: _id, ...rest };
    });
  }

  async findActiveForMerchant(
    merchantRef: string,
    query: Pick<
      PublicOffersQueryDto,
      'condition' | 'availability' | 'sort'
    > = {},
  ): Promise<Record<string, unknown>[]> {
    const merchant = await this.merchantsService.findPublicByIdOrSlug(
      merchantRef,
    );
    const merchantId = merchant._id as Types.ObjectId;

    const filter: Record<string, unknown> = {
      merchant: merchantId,
      status: OfferStatus.Active,
    };
    if (query.condition) filter.condition = query.condition;
    if (query.availability) filter.availability = query.availability;

    const offers = await this.offerModel
      .find(filter)
      .sort(this.sortSpec(query.sort))
      .populate({ path: 'product', select: 'name nameAr slug brand type category' })
      .populate({ path: 'merchant', select: MERCHANT_PUBLIC_FIELDS })
      .lean()
      .exec();

    return offers.map((offer) => {
      const { _id, __v, ...rest } = offer as unknown as Record<
        string,
        unknown
      > & { _id: unknown; __v?: number };
      return { id: _id, ...rest };
    });
  }

  async createForUser(
    user: AuthUser,
    dto: MerchantOfferDto,
  ): Promise<Record<string, unknown>> {
    const merchant = await this.requireApprovedMerchant(user.userId);
    const product = await this.productModel
      .findById(dto.productId)
      .select('_id isActive')
      .lean()
      .exec();
    if (!product || !product.isActive) {
      throw new NotFoundException('Product not found');
    }
    const { productId: _, ...fields } = dto;
    try {
      const offer = await this.offerModel.create({
        ...fields,
        product: product._id,
        merchant: merchant._id,
      });
      return this.serialize(
        offer.toObject() as unknown as Record<string, unknown>,
      );
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException(
          'An offer already exists for this product',
        );
      }
      throw error;
    }
  }

  async updateForUser(
    user: AuthUser,
    offerId: string,
    dto: UpdateOfferDto,
  ): Promise<Record<string, unknown>> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException('Offer not found');
    }
    const merchant = await this.merchantsService.findById(
      offer.merchant as Types.ObjectId,
    );
    if (merchant.owner.toString() !== user.userId) {
      throw new ForbiddenException('You can only manage your own offers');
    }
    const nextStatus = dto.status ?? offer.status;
    if (
      nextStatus === OfferStatus.Active &&
      merchant.status !== MerchantStatus.Approved
    ) {
      throw new ForbiddenException('Only approved merchants can publish offers');
    }
    Object.assign(offer, dto);
    await offer.save();
    return this.serialize(
      offer.toObject() as unknown as Record<string, unknown>,
    );
  }

  async listMine(user: AuthUser): Promise<Record<string, unknown>[]> {
    const merchantIds = await this.merchantsService.findIdsByOwner(
      user.userId,
    );
    if (merchantIds.length === 0) {
      return [];
    }
    const offers = await this.offerModel
      .find({ merchant: { $in: merchantIds } })
      .populate({ path: 'product', select: 'name nameAr slug brand type category' })
      .populate({ path: 'merchant', select: 'name slug' })
      .sort({ updatedAt: -1 })
      .lean()
      .exec();
    return offers.map((offer) =>
      this.serialize(offer as unknown as Record<string, unknown>),
    );
  }

  private async requireApprovedMerchant(userId: string) {
    const merchant = await this.merchantsService.findByOwner(
      userId,
      MerchantStatus.Approved,
    );
    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }
    if (merchant.status !== MerchantStatus.Approved) {
      throw new ForbiddenException('Only approved merchants can publish offers');
    }
    return merchant;
  }

  private serialize(offer: Record<string, unknown>): Record<string, unknown> {
    const { _id, __v, ...rest } = offer;
    return { id: _id, ...rest };
  }

  private sortSpec(sort?: OfferSort): Record<string, 1 | -1> {
    switch (sort) {
      case OfferSort.PriceDesc:
        return { price: -1, updatedAt: -1 };
      case OfferSort.Newest:
        return { updatedAt: -1, price: 1 };
      case OfferSort.PriceAsc:
      default:
        return { price: 1, updatedAt: -1 };
    }
  }
}
