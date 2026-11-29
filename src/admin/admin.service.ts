import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MerchantsService } from '../merchants/merchants.service.js';
import { UsersService } from '../users/users.service.js';
import { CategoriesService } from '../categories/categories.service.js';
import { MerchantStatus, ProductType, ReportStatus } from '../common/enums.js';
import { PaginatedResult } from '../common/dto/pagination.dto.js';
import { SetMerchantStatusDto } from './dto/set-merchant-status.dto.js';
import { CreateCompatibilityDto } from '../compatibility/dto/create-compatibility.dto.js';
import { ReviewCompatibilityDto } from './dto/review-compatibility.dto.js';
import { ListMerchantsQueryDto } from './dto/list-merchants-query.dto.js';
import { ListCompatibilitiesQueryDto } from './dto/list-compatibilities-query.dto.js';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto.js';
import { ListAdminUsersQueryDto } from './dto/list-admin-users-query.dto.js';
import { ListAdminProductsQueryDto } from './dto/list-admin-products-query.dto.js';
import { UpdateAdminProductDto } from './dto/update-admin-product.dto.js';
import { ListAdminOffersQueryDto, UpdateAdminOfferDto } from './dto/list-admin-offers-query.dto.js';
import { ListReportsQueryDto, UpdateReportStatusDto } from './dto/list-reports-query.dto.js';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto.js';
import { CreateCategoryDto } from '../categories/dto/create-category.dto.js';
import { UpdateCategoryDto } from '../categories/dto/update-category.dto.js';
import {
  Compatibility,
  CompatibilityDocument,
} from '../compatibility/schemas/compatibility.schema.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import {
  DeviceModel,
  DeviceModelDocument,
} from '../catalog/schemas/device-model.schema.js';
import { Offer, OfferDocument } from '../offers/schemas/offer.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { Category, CategoryDocument } from '../categories/schemas/category.schema.js';
import { Report, ReportDocument } from '../reports/schemas/report.schema.js';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema.js';
import { AuthUser } from '../common/decorators/current-user.decorator.js';

const COMPAT_POPULATE = [
  { path: 'part', select: 'name nameAr slug brand partNumber type' },
  {
    path: 'deviceModel',
    select: 'brand brandAr family model modelAr modelNumber',
  },
];

@Injectable()
export class AdminService {
  constructor(
    private readonly merchantsService: MerchantsService,
    private readonly usersService: UsersService,
    @InjectModel(Compatibility.name)
    private compatibilityModel: Model<CompatibilityDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(DeviceModel.name)
    private deviceModelModel: Model<DeviceModelDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(Offer.name) private offerModel: Model<OfferDocument>,
    @InjectModel(Report.name) private reportModel: Model<ReportDocument>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
    private readonly categoriesService: CategoriesService,
  ) {}

  private audit(
    actor: AuthUser,
    action: string,
    entityType: string,
    entityId?: string,
    detail?: string,
  ): void {
    void this.auditLogModel
      .create({
        actor: new Types.ObjectId(actor.userId),
        actorRole: actor.role,
        action,
        entityType,
        entityId,
        detail,
      })
      .catch(() => undefined);
  }

  async stats() {
    const [users, merchantPage, products, activeProducts, offers, compatibilities, reports] =
      await Promise.all([
        this.userModel.countDocuments().exec(),
        this.merchantsService.listForAdmin({ page: 1, limit: 1 }),
        this.productModel.countDocuments().exec(),
        this.productModel.countDocuments({ isActive: true }).exec(),
        this.offerModel.countDocuments().exec(),
        this.compatibilityModel.countDocuments().exec(),
        this.reportModel
          .countDocuments({ status: ReportStatus.Open })
          .exec(),
      ]);
    const approved = await this.merchantsService.getApprovedMerchantIds();
    return {
      users,
      merchants: approved.length,
      totalMerchants: merchantPage.total,
      products: activeProducts,
      totalProducts: products,
      offers,
      compatibilities,
      openReports: reports,
    };
  }

  async listUsers(query: ListAdminUsersQueryDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.status) filter.status = query.status;
    if (query.q) {
      const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ email: regex }, { fullName: regex }];
    }
    const [data, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data.map((u) => ({ ...u, id: u._id, _id: undefined })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateUser(id: string, dto: UpdateAdminUserDto, actor: AuthUser) {
    if (id === actor.userId && (dto.role || dto.status)) {
      throw new ForbiddenException('You cannot change your own role or status');
    }
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (dto.role) user.role = dto.role;
    if (dto.status) user.status = dto.status;
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    await user.save();
    this.audit(actor, 'user.update', 'user', id, JSON.stringify(dto));
    return this.usersService.toPublic(user);
  }

  async listProducts(query: ListAdminProductsQueryDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.type) filter.type = query.type;
    if (query.isActive === 'true') filter.isActive = true;
    if (query.isActive === 'false') filter.isActive = false;
    if (query.q) {
      const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { nameAr: regex }, { brand: regex }, { slug: regex }];
    }
    const [data, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate({ path: 'category', select: 'name nameAr slug' })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data.map((p) => ({ ...p, id: p._id })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateProduct(id: string, dto: UpdateAdminProductDto, actor: AuthUser) {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    const { isActive, ...fields } = dto;
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        (product as unknown as Record<string, unknown>)[key] = value;
      }
    }
    if (isActive !== undefined) product.isActive = isActive;
    await product.save();
    this.audit(actor, 'product.update', 'product', id, JSON.stringify(dto));
    return product.toObject();
  }

  listCategories() {
    return this.categoriesService.findAll();
  }

  async createCategory(dto: CreateCategoryDto, actor: AuthUser) {
    const category = await this.categoriesService.create(dto);
    this.audit(actor, 'category.create', 'category', category.id as string, dto.slug);
    return category;
  }

  async updateCategory(id: string, dto: UpdateCategoryDto, actor: AuthUser) {
    const category = await this.categoriesService.update(id, dto);
    this.audit(actor, 'category.update', 'category', id, JSON.stringify(dto));
    return category;
  }

  async listDeviceModels(query: { q?: string; page?: number; limit?: number }) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.q) {
      const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ brand: regex }, { model: regex }, { modelNumber: regex }];
    }
    const [data, total] = await Promise.all([
      this.deviceModelModel
        .find(filter)
        .populate({ path: 'category', select: 'name nameAr slug' })
        .sort({ brand: 1, model: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.deviceModelModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data.map((d) => ({ ...d, id: d._id })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listOffers(query: ListAdminOffersQueryDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.merchantId) filter.merchant = new Types.ObjectId(query.merchantId);
    const [data, total] = await Promise.all([
      this.offerModel
        .find(filter)
        .populate({ path: 'product', select: 'name nameAr slug brand' })
        .populate({ path: 'merchant', select: 'name slug city status' })
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.offerModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data.map((o) => ({ ...o, id: o._id })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateOffer(id: string, dto: UpdateAdminOfferDto, actor: AuthUser) {
    const offer = await this.offerModel.findById(id).exec();
    if (!offer) {
      throw new NotFoundException('Offer not found');
    }
    offer.status = dto.status;
    await offer.save();
    this.audit(actor, 'offer.moderate', 'offer', id, `status=${dto.status}`);
    return { id: offer._id.toString(), status: offer.status };
  }

  async listReports(query: ListReportsQueryDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    const [data, total] = await Promise.all([
      this.reportModel
        .find(filter)
        .populate({ path: 'reporter', select: 'email fullName' })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.reportModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data.map((r) => ({ ...r, id: r._id })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateReportStatus(id: string, dto: UpdateReportStatusDto, actor: AuthUser) {
    const report = await this.reportModel.findById(id).exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    report.status = dto.status;
    await report.save();
    this.audit(actor, 'report.update', 'report', id, `status=${dto.status}`);
    return { id: report._id.toString(), status: report.status };
  }

  async listAuditLogs(query: ListAuditLogsQueryDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 50, 100);
    const filter: Record<string, unknown> = {};
    if (query.entityType) filter.entityType = query.entityType;
    if (query.actorId) filter.actor = new Types.ObjectId(query.actorId);
    const [data, total] = await Promise.all([
      this.auditLogModel
        .find(filter)
        .populate({ path: 'actor', select: 'email fullName role' })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.auditLogModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data.map((l) => ({ ...l, id: l._id })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  listMerchants(query: ListMerchantsQueryDto) {
    return this.merchantsService.listForAdmin(query);
  }

  async setMerchantStatus(id: string, dto: SetMerchantStatusDto, actor: AuthUser) {
    const merchant = await this.merchantsService.setStatus(
      id,
      dto.status,
      dto.reason,
    );
    if (dto.status === MerchantStatus.Approved && merchant.owner) {
      await this.usersService.grantMerchantRole(
        (merchant.owner as Types.ObjectId).toString(),
      );
    }
    this.audit(actor, 'merchant.status', 'merchant', id, `status=${dto.status}`);
    return merchant;
  }

  async listCompatibilities(
    query: ListCompatibilitiesQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter = query.status ? { status: query.status } : {};
    const [data, total] = await Promise.all([
      this.compatibilityModel
        .find(filter)
        .populate(COMPAT_POPULATE)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.compatibilityModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createCompatibility(dto: CreateCompatibilityDto, actor?: AuthUser) {
    const part = await this.productModel.findById(dto.partId).exec();
    if (!part || part.type !== ProductType.SparePart) {
      throw new BadRequestException('partId must reference a spare part product');
    }
    const deviceModel = await this.deviceModelModel
      .findById(dto.deviceModelId)
      .exec();
    if (!deviceModel) {
      throw new NotFoundException('Device model not found');
    }
    try {
      const doc = await this.compatibilityModel.create({
        part: new Types.ObjectId(dto.partId),
        deviceModel: new Types.ObjectId(dto.deviceModelId),
        status: dto.status,
        source: dto.source,
        reportedByMerchant: dto.reportedByMerchantId
          ? new Types.ObjectId(dto.reportedByMerchantId)
          : undefined,
        notes: dto.notes,
      });
      const populated = await this.compatibilityModel
        .findById(doc._id)
        .populate(COMPAT_POPULATE)
        .lean()
        .exec();
      if (actor) {
        this.audit(actor, 'compatibility.create', 'compatibility', doc._id.toString());
      }
      return populated;
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new BadRequestException(
          'A compatibility record already exists for this part and device model',
        );
      }
      throw error;
    }
  }

  async reviewCompatibility(
    id: string,
    dto: ReviewCompatibilityDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Compatibility record not found');
    }
    const doc = await this.compatibilityModel.findById(id).exec();
    if (!doc) {
      throw new NotFoundException('Compatibility record not found');
    }
    doc.status = dto.status;
    doc.reviewedBy = new Types.ObjectId(admin.userId);
    doc.reviewedAt = new Date();
    if (dto.notes !== undefined) doc.notes = dto.notes;
    await doc.save();
    this.audit(admin, 'compatibility.review', 'compatibility', id, `status=${dto.status}`);
    const populated = await this.compatibilityModel
      .findById(doc._id)
      .populate(COMPAT_POPULATE)
      .lean()
      .exec();
    return populated as unknown as Record<string, unknown>;
  }
}
