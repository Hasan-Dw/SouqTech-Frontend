import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema.js';
import { UserRole, UserStatus } from '../common/enums.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { CreateComparisonDto } from './dto/create-comparison.dto.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import { ComparisonsService } from '../comparisons/comparisons.service.js';

const FAVORITE_PRODUCT_FIELDS =
  'name nameAr slug brand type modelNumber partNumber specifications category comparisonGroup isActive';

export interface PublicUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  fullName?: string;
  phone?: string;
  city?: string;
  address?: string;
  createdAt?: Date;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private readonly comparisonsService: ComparisonsService,
  ) {}

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const exists = await this.userModel.exists({ email: dto.email });
    if (exists) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      email: dto.email,
      passwordHash,
      role: dto.role ?? UserRole.Customer,
      status: dto.status ?? UserStatus.Active,
      fullName: dto.fullName,
      phone: dto.phone,
    });
    return this.toPublic(user);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .exec();
  }

  async setPasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.userModel.updateOne({ _id: userId }, { $set: { passwordHash } });
  }

  async grantMerchantRole(userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) {
      return;
    }
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId), role: { $ne: UserRole.Admin } },
      { $set: { role: UserRole.Merchant } },
    );
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toPublic(user);
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<PublicUser> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { fullName, phone, city, address } = dto;
    if (fullName !== undefined) user.fullName = fullName;
    if (phone !== undefined) user.phone = phone;
    if (city !== undefined) user.city = city;
    if (address !== undefined) user.address = address;
    await user.save();
    return this.toPublic(user);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<void> {
    const user = await this.userModel
      .findById(userId)
      .select('+passwordHash')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const matches = await bcrypt.compare(
      dto.currentPassword,
      user.passwordHash,
    );
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await user.save();
  }

  async listFavorites(userId: string): Promise<Record<string, unknown>[]> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const products = await this.productModel
      .find({ _id: { $in: user.favorites ?? [] }, isActive: true })
      .populate({ path: 'category', select: 'name nameAr slug comparisonGroup' })
      .lean()
      .exec();
    const order = new Map(
      (user.favorites ?? []).map((id, index) => [id.toString(), index]),
    );
    return products
      .sort(
        (a, b) =>
          (order.get(a._id.toString()) ?? 0) -
          (order.get(b._id.toString()) ?? 0),
      )
      .map((p) => ({
        ...p,
        _id: undefined,
        id: p._id.toString(),
      }));
  }

  async addFavorite(userId: string, productId: string): Promise<void> {
    const product = await this.productModel
      .findOne({ _id: productId, isActive: true })
      .select('_id')
      .lean()
      .exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    await this.userModel.updateOne(
      { _id: userId, favorites: { $ne: new Types.ObjectId(productId) } },
      { $addToSet: { favorites: new Types.ObjectId(productId) } },
    );
  }

  async removeFavorite(userId: string, productId: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $pull: { favorites: new Types.ObjectId(productId) } },
    );
  }

  async listComparisons(userId: string): Promise<Record<string, unknown>[]> {
    const user = await this.userModel
      .findById(userId)
      .select('savedComparisons')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const allIds = (user.savedComparisons ?? []).flatMap((c) =>
      c.productIds.map((id) => id.toString()),
    );
    const products = await this.productModel
      .find({ _id: { $in: allIds } })
      .select(FAVORITE_PRODUCT_FIELDS)
      .lean()
      .exec();
    const byId = new Map(products.map((p) => [p._id.toString(), p]));
    return (user.savedComparisons ?? []).map((comparison) => ({
      id: comparison._id?.toString(),
      name: comparison.name,
      createdAt: comparison.createdAt,
      products: comparison.productIds
        .map((id) => byId.get(id.toString()))
        .filter(Boolean),
    }));
  }

  async createComparison(
    userId: string,
    dto: CreateComparisonDto,
  ): Promise<Record<string, unknown>> {
    const { products } = await this.comparisonsService.validate(
      dto.productIds,
    );
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const entry = {
      name: dto.name,
      productIds: products.map((p) => new Types.ObjectId(p.id)),
      createdAt: new Date(),
    };
    user.savedComparisons = [...(user.savedComparisons ?? []), entry];
    await user.save();
    const saved = user.savedComparisons[user.savedComparisons.length - 1];
    return {
      id: saved._id?.toString(),
      name: saved.name,
      createdAt: saved.createdAt,
      products,
    };
  }

  async deleteComparison(userId: string, comparisonId: string): Promise<void> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const before = (user.savedComparisons ?? []).length;
    user.savedComparisons = (user.savedComparisons ?? []).filter(
      (c) => c._id?.toString() !== comparisonId,
    );
    if (user.savedComparisons.length === before) {
      throw new NotFoundException('Comparison not found');
    }
    await user.save();
  }

  toPublic(user: UserDocument): PublicUser {
    return {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      status: user.status,
      fullName: user.fullName,
      phone: user.phone,
      city: user.city,
      address: user.address,
      createdAt: (user as unknown as { createdAt?: Date }).createdAt,
    };
  }
}
